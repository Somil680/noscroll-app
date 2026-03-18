package com.noscroll.app

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

class NoScrollModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val TAG = "NoScrollModule"
        private var reactContext: ReactApplicationContext? = null

        fun sendEvent(eventName: String, params: Map<String, Any>) {
            val writableMap = Arguments.createMap()
            params.forEach { (key, value) ->
                when (value) {
                    is String -> writableMap.putString(key, value)
                    is Int -> writableMap.putInt(key, value)
                    is Long -> writableMap.putDouble(key, value.toDouble())
                    is Boolean -> writableMap.putBoolean(key, value)
                    is Double -> writableMap.putDouble(key, value)
                }
            }
            
            reactContext?.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                ?.emit(eventName, writableMap)
        }
    }

    init {
        Companion.reactContext = reactContext
    }

    override fun getName(): String {
        return "NoScrollModule"
    }

    @ReactMethod
    fun isAccessibilityServiceEnabled(promise: Promise) {
        try {
            val enabled = NoScrollAccessibilityService.isServiceRunning
            promise.resolve(enabled)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }

    @ReactMethod
    fun openAccessibilitySettings() {
        try {
            val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            reactApplicationContext.startActivity(intent)
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    @ReactMethod
    fun checkOverlayPermission(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val canDrawOverlays = Settings.canDrawOverlays(reactApplicationContext)
                promise.resolve(canDrawOverlays)
            } else {
                promise.resolve(true)
            }
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }

    @ReactMethod
    fun requestOverlayPermission() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:${reactApplicationContext.packageName}")
                )
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                reactApplicationContext.startActivity(intent)
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    @ReactMethod
    fun startMonitoring(config: ReadableMap) {
        try {
            val appsArray = config.getArray("apps") ?: return
            val configs = mutableListOf<NoScrollAccessibilityService.AppConfig>()

            for (i in 0 until appsArray.size()) {
                val appConfig = appsArray.getMap(i) ?: continue
                configs.add(
                    NoScrollAccessibilityService.AppConfig(
                        packageName = appConfig.getString("packageName") ?: "",
                        enabled = appConfig.getBoolean("enabled"),
                        timeLimit = appConfig.getInt("timeLimit")
                    )
                )
            }

            NoScrollAccessibilityService.instance?.startMonitoring(configs)
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    @ReactMethod
    fun stopMonitoring() {
        try {
            NoScrollAccessibilityService.instance?.stopMonitoring()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    @ReactMethod
    fun getUsageStats(promise: Promise) {
        try {
            val stats = NoScrollAccessibilityService.instance?.getStats() ?: emptyMap()
            
            val result = Arguments.createMap()
            
            val instagramStats = stats["com.instagram.android"] ?: emptyMap()
            val instagramMap = Arguments.createMap()
            instagramMap.putInt("timeSpent", instagramStats["timeSpent"] ?: 0)
            instagramMap.putInt("blockCount", instagramStats["blockCount"] ?: 0)
            result.putMap("instagram", instagramMap)
            
            val youtubeStats = stats["com.google.android.youtube"] ?: emptyMap()
            val youtubeMap = Arguments.createMap()
            youtubeMap.putInt("timeSpent", youtubeStats["timeSpent"] ?: 0)
            youtubeMap.putInt("blockCount", youtubeStats["blockCount"] ?: 0)
            result.putMap("youtube", youtubeMap)
            
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }
}