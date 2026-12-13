package com.hush.app

import android.annotation.SuppressLint
import android.app.Activity
import android.app.ActivityManager
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import java.io.File

/**
 * Hosts the web app (the repo's web/ folder, packaged as assets) in a full-screen WebView.
 * The page talks to this class through the "HushApp" bridge (see Bridge below).
 */
@Suppress("DEPRECATION")
class MainActivity : Activity() {

    private lateinit var web: WebView
    private var customView: View? = null
    private var customCallback: WebChromeClient.CustomViewCallback? = null
    private var keepAlive = false   // true while the Sleep sounds are playing, so audio survives a screen-off

    private var keepScreenOn = false

    private fun applyKeepScreenOn() {
        web.keepScreenOn = keepScreenOn
        if (keepScreenOn) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        web.setBackgroundColor(Color.parseColor("#0F2518"))   // no white flash while loading
        web.overScrollMode = View.OVER_SCROLL_NEVER
        with(web.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true                 // the diary, garden and settings live in localStorage
            mediaPlaybackRequiresUserGesture = false // lets the background music start by itself
            allowFileAccess = true
            textZoom = 100                           // the app's own text sizes, whatever the system font scale
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
        }
        web.addJavascriptInterface(Bridge(), "HushApp")
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                if (uri.scheme == "file") return false            // our own pages stay in the app
                val action = if (uri.scheme == "tel") Intent.ACTION_DIAL else Intent.ACTION_VIEW
                try {
                    startActivity(Intent(action, uri))             // phone numbers open the dialer, links open the browser
                } catch (e: Exception) {
                    // nothing can open it: ignore
                }
                return true
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            // full-screen video (the Nature videos have a full-screen button)
            override fun onShowCustomView(view: View?, callback: WebChromeClient.CustomViewCallback?) {
                if (view == null || customView != null) {
                    callback?.onCustomViewHidden()
                    return
                }
                customView = view
                customCallback = callback
                (window.decorView as FrameLayout).addView(
                    view, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT)
                )
                web.visibility = View.GONE
                window.addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN)
            }

            override fun onHideCustomView() {
                hideCustomView()
            }
        }
        setContentView(web)
        web.loadUrl("file:///android_asset/index.html")
    }

    private fun hideCustomView() {
        val view = customView ?: return
        (window.decorView as FrameLayout).removeView(view)
        customView = null
        customCallback?.onCustomViewHidden()
        customCallback = null
        web.visibility = View.VISIBLE
        window.clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN)
    }

    // Back: close full-screen video, else let the page handle it (end an animation, wake the dimmed screen,
    // go back to the Release tab), and leave the app only from the Release tab.
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (customView != null) {
            hideCustomView()
            return
        }
        web.evaluateJavascript("window.hushBack ? window.hushBack() : false") { result ->
            if (result != "true") finish()
        }
    }

    override fun onPause() {
        super.onPause()
        if (!keepAlive) web.onPause()   // pauses the page (and its music) in the background
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
        applyKeepScreenOn()
    }

    // screen pinning shows system messages over the app: set the flag again once Hush is back in front
    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) applyKeepScreenOn()
    }

    override fun onDestroy() {
        web.destroy()
        super.onDestroy()
    }

    private fun toast(message: String) {
        runOnUiThread { Toast.makeText(this, message, Toast.LENGTH_SHORT).show() }
    }

    /** Native features the page can call as window.HushApp.xxx(...). */
    inner class Bridge {

        /** Focus mode and Sleep mode: stop the screen from auto-locking. */
        @JavascriptInterface
        fun keepAwake(on: Boolean) {
            runOnUiThread {
                keepScreenOn = on
                applyKeepScreenOn()
            }
        }

        /** Sleep mode: real screen brightness, 0.0 to 1.0. Pass -1 to go back to the system setting. */
        @JavascriptInterface
        fun setBrightness(level: Float) {
            runOnUiThread {
                val params = window.attributes
                params.screenBrightness = level
                window.attributes = params
            }
        }

        /** Sleep mode: do not pause the page when the app goes to the background, so the sounds keep playing. */
        @JavascriptInterface
        fun keepAlive(on: Boolean) {
            keepAlive = on
        }

        /** Focus mode: pin the phone to Hush (Android asks the user to confirm). Home and Recents stop working until it ends. */
        @JavascriptInterface
        fun startPin() {
            runOnUiThread {
                try {
                    startLockTask()
                } catch (e: Exception) {
                    // not allowed on this device: the page falls back to its own rules
                }
            }
        }

        /** Focus mode: release the pin when the session ends. */
        @JavascriptInterface
        fun stopPin() {
            runOnUiThread {
                try {
                    stopLockTask()
                } catch (e: Exception) {
                    // was not pinned
                }
            }
        }

        /** 0 = not pinned (screen pinning may be off in Settings), 1 or 2 = pinned. */
        @JavascriptInterface
        fun pinState(): Int {
            val am = getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            return am.lockTaskModeState
        }

        /** Draw: save the picture (a PNG data URL) into Pictures/Hush. */
        @JavascriptInterface
        fun saveImage(dataUrl: String) {
            try {
                val bytes = Base64.decode(dataUrl.substringAfter(","), Base64.DEFAULT)
                val name = "hush-drawing-" + System.currentTimeMillis() + ".png"
                if (Build.VERSION.SDK_INT >= 29) {
                    val values = ContentValues().apply {
                        put(MediaStore.Images.Media.DISPLAY_NAME, name)
                        put(MediaStore.Images.Media.MIME_TYPE, "image/png")
                        put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Hush")
                    }
                    val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
                        ?: throw IllegalStateException("could not create the file")
                    contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
                    toast("Saved to Pictures/Hush")
                } else {
                    val dir = getExternalFilesDir(Environment.DIRECTORY_PICTURES) ?: filesDir
                    File(dir, name).writeBytes(bytes)
                    toast("Saved in the app's Pictures folder")
                }
            } catch (e: Exception) {
                toast("Could not save the picture")
            }
        }
    }
}
