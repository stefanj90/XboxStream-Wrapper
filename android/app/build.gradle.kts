import java.net.HttpURLConnection
import java.net.URI

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.stefanj90.xboxstream"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.stefanj90.xboxstream"
        minSdk = 24
        targetSdk = 35
        versionCode = 3
        versionName = "1.3.0"

        ndk {
            // Support both 32-bit and 64-bit Amazon Fire HD 8 & Android devices
            abiFilters += listOf("armeabi-v7a", "arm64-v8a")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

val downloadBetterXcloud by tasks.registering {
    val outputFile = file("src/main/assets/better-xcloud/better-xcloud.user.js")
    outputs.file(outputFile)

    doLast {
        outputFile.parentFile.mkdirs()
        val scriptUrl =
            "https://github.com/redphx/better-xcloud/releases/latest/download/better-xcloud.user.js"
        logger.lifecycle("Downloading Better xCloud userscript from $scriptUrl ...")

        var currentUrl = scriptUrl
        var redirects = 0
        var downloaded: String? = null

        while (redirects < 5) {
            val conn = URI(currentUrl).toURL().openConnection() as HttpURLConnection
            conn.instanceFollowRedirects = false
            conn.connectTimeout = 15_000
            conn.readTimeout = 30_000
            conn.setRequestProperty("User-Agent", "XboxStream-Android-Build/1.3.0")

            val code = conn.responseCode
            if (code in 301..308) {
                val location = conn.getHeaderField("Location")
                    ?: throw GradleException("Redirect without Location header from $currentUrl")
                currentUrl = URI(currentUrl).resolve(location).toString()
                conn.disconnect()
                redirects++
                continue
            }

            if (code != HttpURLConnection.HTTP_OK) {
                conn.disconnect()
                throw GradleException("Failed to download Better xCloud (HTTP $code) from $currentUrl")
            }

            downloaded = conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
            conn.disconnect()
            break
        }

        val content = downloaded
            ?: throw GradleException("Too many redirects while downloading Better xCloud")
        if (!content.contains("==UserScript==") && !content.contains("Better xCloud")) {
            throw GradleException("Downloaded Better xCloud content appears invalid")
        }

        outputFile.writeText(content, Charsets.UTF_8)
        logger.lifecycle("Saved Better xCloud userscript (${outputFile.length()} bytes) to ${outputFile.path}")
    }
}

tasks.named("preBuild") {
    dependsOn(downloadBetterXcloud)
}

dependencies {
    implementation("org.mozilla.geckoview:geckoview:143.0.20251003115653")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.core:core-ktx:1.15.0")
}
