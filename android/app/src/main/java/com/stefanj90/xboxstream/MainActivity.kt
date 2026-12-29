package com.stefanj90.xboxstream

import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import org.mozilla.geckoview.AllowOrDeny
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoRuntimeSettings
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoSessionSettings
import org.mozilla.geckoview.GeckoView

class MainActivity : AppCompatActivity() {

    private lateinit var geckoView: GeckoView
    private lateinit var geckoSession: GeckoSession
    private var canGoBack: Boolean = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        enterImmersiveMode()

        geckoView = GeckoView(this).apply {
            layoutParams = FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#101010"))
            isFocusable = true
            isFocusableInTouchMode = true
        }
        setContentView(geckoView)

        val runtime = getOrCreateRuntime()

        val sessionSettings = GeckoSessionSettings.Builder()
            .usePrivateMode(false)
            .build()

        geckoSession = GeckoSession(sessionSettings).apply {
            permissionDelegate = object : GeckoSession.PermissionDelegate {
                override fun onContentPermissionRequest(
                    session: GeckoSession,
                    perm: GeckoSession.PermissionDelegate.ContentPermission
                ): GeckoResult<Int> {
                    val decision = when (perm.permission) {
                        GeckoSession.PermissionDelegate.PERMISSION_AUTOPLAY_AUDIBLE,
                        GeckoSession.PermissionDelegate.PERMISSION_AUTOPLAY_INAUDIBLE,
                        GeckoSession.PermissionDelegate.PERMISSION_MEDIA_KEY_SYSTEM_ACCESS,
                        GeckoSession.PermissionDelegate.PERMISSION_PERSISTENT_STORAGE ->
                            GeckoSession.PermissionDelegate.ContentPermission.VALUE_ALLOW
                        else ->
                            GeckoSession.PermissionDelegate.ContentPermission.VALUE_DENY
                    }
                    return GeckoResult.fromValue(decision)
                }
            }

            contentDelegate = object : GeckoSession.ContentDelegate {
                override fun onFullScreen(session: GeckoSession, fullScreen: Boolean) {
                    enterImmersiveMode()
                }
            }

            navigationDelegate = object : GeckoSession.NavigationDelegate {
                override fun onCanGoBack(session: GeckoSession, canGoBack: Boolean) {
                    this@MainActivity.canGoBack = canGoBack
                }

                override fun onLoadRequest(
                    session: GeckoSession,
                    request: GeckoSession.NavigationDelegate.LoadRequest
                ): GeckoResult<AllowOrDeny> {
                    if (request.target == GeckoSession.NavigationDelegate.TARGET_WINDOW_NEW) {
                        session.loadUri(request.uri)
                        return GeckoResult.fromValue(AllowOrDeny.DENY)
                    }
                    return GeckoResult.fromValue(AllowOrDeny.ALLOW)
                }
            }
        }

        geckoSession.open(runtime)
        geckoView.setSession(geckoSession)
        geckoView.requestFocus()

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (canGoBack) {
                    geckoSession.goBack()
                }
            }
        })

        // Register built-in Better xCloud WebExtension before loading Xbox Cloud Gaming
        runtime.webExtensionController
            .ensureBuiltIn(EXTENSION_URI, EXTENSION_ID)
            .accept(
                {
                    Log.i(TAG, "Better xCloud built-in WebExtension ready")
                    geckoSession.loadUri(START_URL)
                },
                { error ->
                    Log.e(TAG, "Failed to install Better xCloud WebExtension", error)
                    geckoSession.loadUri(START_URL)
                }
            )
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            enterImmersiveMode()
            geckoView.requestFocus()
        }
    }

    override fun onDestroy() {
        if (::geckoSession.isInitialized) {
            geckoSession.close()
        }
        super.onDestroy()
    }

    private fun enterImmersiveMode() {
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }

    private fun getOrCreateRuntime(): GeckoRuntime {
        sharedRuntime?.let { return it }
        val settings = GeckoRuntimeSettings.Builder()
            .javaScriptEnabled(true)
            .remoteDebuggingEnabled(false)
            .consoleOutput(false)
            .build()
        return GeckoRuntime.create(applicationContext, settings).also {
            sharedRuntime = it
        }
    }

    companion object {
        private const val TAG = "XboxStream"
        private const val START_URL = "https://www.xbox.com/play"
        private const val EXTENSION_URI = "resource://android/assets/better-xcloud/"
        private const val EXTENSION_ID = "better-xcloud@xboxstream.local"

        @Volatile
        private var sharedRuntime: GeckoRuntime? = null
    }
}
