package com.noscroll.app

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo

class NoScrollAccessibilityService : AccessibilityService() {

    companion object {
        private const val TAG = "NoScrollA11yService"
        private const val INSTAGRAM_PACKAGE = "com.instagram.android"
        private const val YOUTUBE_PACKAGE = "com.google.android.youtube"
        
        @Volatile
        var instance: NoScrollAccessibilityService? = null
            private set

        var isServiceRunning = false
            private set
    }

    private val handler = Handler(Looper.getMainLooper())
    private val appTimers = mutableMapOf<String, AppTimer>()
    private var monitoringEnabled = false
    private var appConfigs = mutableMapOf<String, AppConfig>()

    data class AppConfig(
        val packageName: String,
        val enabled: Boolean,
        val timeLimit: Int // in seconds
    )

    data class AppTimer(
        var startTime: Long = 0,
        var totalTime: Int = 0,
        var isActive: Boolean = false,
        var blockCount: Int = 0
    )

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
        isServiceRunning = true
        
        Log.d(TAG, "NoScroll Accessibility Service Connected")

        val info = AccessibilityServiceInfo().apply {
            eventTypes = AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED or
                        AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED
            
            feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
            flags = AccessibilityServiceInfo.FLAG_INCLUDE_NOT_IMPORTANT_VIEWS or
                   AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS
            
            packageNames = arrayOf(INSTAGRAM_PACKAGE, YOUTUBE_PACKAGE)
        }
        
        serviceInfo = info
        
        NoScrollModule.sendEvent("onServiceConnected", mapOf("status" to "connected"))
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null || !monitoringEnabled) return

        val packageName = event.packageName?.toString() ?: return
        
        when (packageName) {
            INSTAGRAM_PACKAGE -> handleInstagramEvent(event)
            YOUTUBE_PACKAGE -> handleYouTubeEvent(event)
        }
    }

    private fun handleInstagramEvent(event: AccessibilityEvent) {
        val config = appConfigs[INSTAGRAM_PACKAGE] ?: return
        if (!config.enabled) return

        handler.post {
            val rootNode = rootInActiveWindow ?: return@post
            
            // Check if we're in Reels section
            if (isInReels(rootNode)) {
                handleAppUsage(INSTAGRAM_PACKAGE, "Instagram Reels", config.timeLimit)
            } else {
                stopTimer(INSTAGRAM_PACKAGE)
            }
            
            rootNode.recycle()
        }
    }

    private fun handleYouTubeEvent(event: AccessibilityEvent) {
        val config = appConfigs[YOUTUBE_PACKAGE] ?: return
        if (!config.enabled) return

        handler.post {
            val rootNode = rootInActiveWindow ?: return@post
            
            // Check if we're in Shorts section
            if (isInShorts(rootNode)) {
                handleAppUsage(YOUTUBE_PACKAGE, "YouTube Shorts", config.timeLimit)
            } else {
                stopTimer(YOUTUBE_PACKAGE)
            }
            
            rootNode.recycle()
        }
    }

    private fun isInReels(node: AccessibilityNodeInfo): Boolean {
        // Check for Reels indicators
        return findNodeWithText(node, "Reels") != null ||
               findNodeWithText(node, "reel") != null ||
               node.className?.toString()?.contains("reel", ignoreCase = true) == true
    }

    private fun isInShorts(node: AccessibilityNodeInfo): Boolean {
        // Check for Shorts indicators
        return findNodeWithText(node, "Shorts") != null ||
               findNodeWithText(node, "shorts") != null ||
               node.className?.toString()?.contains("shorts", ignoreCase = true) == true
    }

    private fun findNodeWithText(node: AccessibilityNodeInfo, text: String): AccessibilityNodeInfo? {
        // Check current node
        if (node.text?.toString()?.contains(text, ignoreCase = true) == true ||
            node.contentDescription?.toString()?.contains(text, ignoreCase = true) == true) {
            return node
        }

        // Check children
        for (i in 0 until node.childCount) {
            val child = node.getChild(i) ?: continue
            val result = findNodeWithText(child, text)
            if (result != null) {
                return result
            }
            child.recycle()
        }

        return null
    }

    private fun handleAppUsage(packageName: String, appName: String, timeLimit: Int) {
        var timer = appTimers[packageName]
        
        if (timer == null) {
            timer = AppTimer(startTime = System.currentTimeMillis(), isActive = true)
            appTimers[packageName] = timer
            
            // Notify React Native
            NoScrollModule.sendEvent("onAppDetected", mapOf(
                "packageName" to packageName,
                "appName" to appName
            ))
        }

        if (!timer.isActive) {
            timer.startTime = System.currentTimeMillis()
            timer.isActive = true
        }

        val elapsedSeconds = ((System.currentTimeMillis() - timer.startTime) / 1000).toInt()
        timer.totalTime += elapsedSeconds

        Log.d(TAG, "$appName usage: ${timer.totalTime}s / ${timeLimit}s")

        // Check if time limit exceeded
        if (timer.totalTime >= timeLimit) {
            blockApp(packageName, appName, timer.totalTime)
            timer.blockCount++
            timer.totalTime = 0
            timer.isActive = false
        }
    }

    private fun stopTimer(packageName: String) {
        appTimers[packageName]?.isActive = false
    }

    private fun blockApp(packageName: String, appName: String, timeSpent: Int) {
        Log.d(TAG, "Blocking $appName - time limit reached: ${timeSpent}s")
        
        // Send block event to React Native
        NoScrollModule.sendEvent("onBlockEvent", mapOf(
            "packageName" to packageName,
            "appName" to appName,
            "timeSpent" to timeSpent,
            "timestamp" to System.currentTimeMillis()
        ))

        // Navigate back/home
        performGlobalAction(GLOBAL_ACTION_BACK)
        
        // If back doesn't work, try home
        handler.postDelayed({
            performGlobalAction(GLOBAL_ACTION_HOME)
        }, 500)
    }

    fun startMonitoring(configs: List<AppConfig>) {
        Log.d(TAG, "Starting monitoring with ${configs.size} app configs")
        monitoringEnabled = true
        appConfigs.clear()
        configs.forEach { config ->
            appConfigs[config.packageName] = config
        }
    }

    fun stopMonitoring() {
        Log.d(TAG, "Stopping monitoring")
        monitoringEnabled = false
        appTimers.clear()
    }

    fun getStats(): Map<String, Map<String, Int>> {
        return mapOf(
            INSTAGRAM_PACKAGE to mapOf(
                "timeSpent" to (appTimers[INSTAGRAM_PACKAGE]?.totalTime ?: 0),
                "blockCount" to (appTimers[INSTAGRAM_PACKAGE]?.blockCount ?: 0)
            ),
            YOUTUBE_PACKAGE to mapOf(
                "timeSpent" to (appTimers[YOUTUBE_PACKAGE]?.totalTime ?: 0),
                "blockCount" to (appTimers[YOUTUBE_PACKAGE]?.blockCount ?: 0)
            )
        )
    }

    override fun onInterrupt() {
        Log.d(TAG, "Service interrupted")
    }

    override fun onDestroy() {
        super.onDestroy()
        instance = null
        isServiceRunning = false
        Log.d(TAG, "Service destroyed")
    }
}