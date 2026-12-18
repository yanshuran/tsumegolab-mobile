import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { App } from "@capacitor/app";

const native = () => Capacitor.isNativePlatform();

export async function initNative(onBack: () => boolean) {
  if (!native()) return () => {};
  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: "#2b41a9" });
  } catch {}
  try {
    await SplashScreen.hide({ fadeOutDuration: 260 });
  } catch {}
  let remove: (() => void) | undefined;
  try {
    const listener = await App.addListener("backButton", () => {
      if (onBack()) return;
      App.exitApp();
    });
    remove = () => listener.remove();
  } catch {}
  return () => remove?.();
}

export async function haptic(kind: "tap" | "ok" | "error" | "win" = "tap") {
  if (!native()) return;
  try {
    if (kind === "tap") await Haptics.impact({ style: ImpactStyle.Light });
    else if (kind === "ok")
      await Haptics.notification({ type: NotificationType.Success });
    else if (kind === "error")
      await Haptics.notification({ type: NotificationType.Error });
    else if (kind === "win")
      await Haptics.impact({ style: ImpactStyle.Heavy });
  } catch {}
}
