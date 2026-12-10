package com.calculotransacoes

import android.graphics.Color
import android.os.Build
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.WindowInsetsController
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Toques nativos de interface que o RN não expõe:
 *  - haptic(kind): feedback tátil do sistema (respeita as configurações do aparelho);
 *  - setNavigationBar(cor, iconesClaros): pinta a barra de navegação com a cor do tema.
 */
class AppUiModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

  override fun getName() = "AppUi"

  /** Altura da barra de status em dp (o StatusBar.currentHeight do RN pode vir 0 no boot). */
  override fun getConstants(): Map<String, Any> {
    val res = reactApplicationContext.resources
    val id = res.getIdentifier("status_bar_height", "dimen", "android")
    val px = if (id > 0) res.getDimensionPixelSize(id) else 0
    return mapOf("statusBarHeight" to px / res.displayMetrics.density)
  }

  @ReactMethod
  fun haptic(kind: String) {
    val activity = currentActivity ?: return
    activity.runOnUiThread {
      val view = activity.window?.decorView ?: return@runOnUiThread
      val sdk = Build.VERSION.SDK_INT
      val constante = when (kind) {
        "light" -> HapticFeedbackConstants.CLOCK_TICK
        "select" -> if (sdk >= 27) HapticFeedbackConstants.TEXT_HANDLE_MOVE else HapticFeedbackConstants.CLOCK_TICK
        "medium" -> HapticFeedbackConstants.CONTEXT_CLICK
        "heavy" -> HapticFeedbackConstants.LONG_PRESS
        "success" -> if (sdk >= 30) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.CONTEXT_CLICK
        "error" -> if (sdk >= 30) HapticFeedbackConstants.REJECT else HapticFeedbackConstants.LONG_PRESS
        else -> HapticFeedbackConstants.VIRTUAL_KEY
      }
      view.performHapticFeedback(constante)
    }
  }

  @ReactMethod
  fun setNavigationBar(cor: String, iconesClaros: Boolean) {
    val activity = currentActivity ?: return
    activity.runOnUiThread {
      try {
        val window = activity.window ?: return@runOnUiThread
        window.navigationBarColor = Color.parseColor(cor)
        if (Build.VERSION.SDK_INT >= 30) {
          val flag = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
          window.insetsController?.setSystemBarsAppearance(if (iconesClaros) 0 else flag, flag)
        } else if (Build.VERSION.SDK_INT >= 26) {
          @Suppress("DEPRECATION")
          val atual = window.decorView.systemUiVisibility
          @Suppress("DEPRECATION")
          window.decorView.systemUiVisibility =
            if (iconesClaros) atual and View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR.inv()
            else atual or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        }
      } catch (_: Exception) {
        /* cor inválida ou janela indisponível: ignora */
      }
    }
  }
}
