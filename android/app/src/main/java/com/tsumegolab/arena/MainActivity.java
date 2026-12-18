package com.tsumegolab.arena;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.ServerPath;
import android.os.Bundle;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Native releases always use the web assets shipped in this APK.
        // This does not change the WebView origin or remove player storage.
        bridgeBuilder.setServerPath(new ServerPath(ServerPath.PathType.ASSET_PATH, "public"));
        super.onCreate(savedInstanceState);
    }
}
