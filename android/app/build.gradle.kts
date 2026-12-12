plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.hush.app"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.hush.app"   // change to your own (e.g. com.yourname.hush) BEFORE publishing
        minSdk = 24
        targetSdk = 35
        versionCode = 2                  // +1 for every Play Store upload
        versionName = "2.0"
    }
    // The app's pages, sounds and videos are the repo's web/ folder. It is packaged as-is,
    // so there is nothing to copy and the APK always matches the website.
    sourceSets { getByName("main") { assets.srcDirs("../../web") } }
    androidResources { noCompress += listOf("mp3", "mp4", "woff2") }
    // Release signing: only active when these environment variables are set (see README)
    val ks = System.getenv("HUSH_KEYSTORE")
    if (ks != null) {
        signingConfigs.create("release") {
            storeFile = file(ks)
            storePassword = System.getenv("HUSH_STORE_PASS")
            keyAlias = System.getenv("HUSH_KEY_ALIAS")
            keyPassword = System.getenv("HUSH_KEY_PASS")
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            if (ks != null) signingConfig = signingConfigs.getByName("release")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    lint { abortOnError = false }
}
