package com.haydarzoda.music26;

import android.Manifest;
import android.content.ContentResolver;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "DeviceMusic",
    permissions = {
        @Permission(
            alias = "audio_modern",
            strings = { Manifest.permission.READ_MEDIA_AUDIO }
        ),
        @Permission(
            alias = "audio_legacy",
            strings = { Manifest.permission.READ_EXTERNAL_STORAGE }
        )
    }
)
public class DeviceMusicPlugin extends Plugin {

    private String getActiveAlias() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
            ? "audio_modern"
            : "audio_legacy";
    }

    @PluginMethod
    public void checkPermission(PluginCall call) {
        boolean granted = getPermissionState(getActiveAlias()) == PermissionState.GRANTED;
        JSObject ret = new JSObject();
        ret.put("granted", granted);
        call.resolve(ret);
    }

    @PluginMethod
    public void scanMusic(PluginCall call) {
        String alias = getActiveAlias();
        if (getPermissionState(alias) == PermissionState.GRANTED) {
            JSObject ret = new JSObject();
            ret.put("granted", true);
            ret.put("songs", queryMediaStoreSongs());
            call.resolve(ret);
        } else {
            requestPermissionForAlias(alias, call, "onAudioPermissionResult");
        }
    }

    @PluginMethod
    public void requestPermissionAndScan(PluginCall call) {
        scanMusic(call);
    }

    @PermissionCallback
    private void onAudioPermissionResult(PluginCall call) {
        boolean granted = getPermissionState(getActiveAlias()) == PermissionState.GRANTED;
        JSObject ret = new JSObject();
        ret.put("granted", granted);
        ret.put("songs", granted ? queryMediaStoreSongs() : new JSArray());
        call.resolve(ret);
    }

    private JSArray queryMediaStoreSongs() {
        JSArray songs = new JSArray();
        ContentResolver resolver = getContext().getContentResolver();
        Uri collection = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;

        String[] projection = new String[] {
            MediaStore.Audio.Media._ID,
            MediaStore.Audio.Media.TITLE,
            MediaStore.Audio.Media.ARTIST,
            MediaStore.Audio.Media.ALBUM,
            MediaStore.Audio.Media.ALBUM_ID,
            MediaStore.Audio.Media.DURATION,
            MediaStore.Audio.Media.DATE_ADDED,
            MediaStore.Audio.Media.DATA
        };

        String selection = MediaStore.Audio.Media.IS_MUSIC + " != 0 AND " +
                           MediaStore.Audio.Media.DURATION + " > 0";
        String sortOrder = MediaStore.Audio.Media.TITLE + " ASC";

        try (Cursor cursor = resolver.query(collection, projection, selection, null, sortOrder)) {
            if (cursor == null) return songs;

            int idCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media._ID);
            int titleCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.TITLE);
            int artistCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.ARTIST);
            int albumCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.ALBUM);
            int albumIdCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.ALBUM_ID);
            int durationCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.DURATION);
            int dateCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.DATE_ADDED);
            int dataCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.DATA);

            while (cursor.moveToNext()) {
                long id = cursor.getLong(idCol);
                String title = cursor.getString(titleCol);
                String artist = cursor.getString(artistCol);
                String album = cursor.getString(albumCol);
                long albumId = cursor.getLong(albumIdCol);
                long duration = cursor.getLong(durationCol);
                long dateAdded = cursor.getLong(dateCol);
                String filePath = cursor.getString(dataCol);

                if (filePath == null || filePath.isEmpty()) continue;

                JSObject item = new JSObject();
                item.put("id", String.valueOf(id));
                item.put("title", title != null && !title.isEmpty() ? title : "Unknown Track");
                item.put("artist", artist != null && !artist.isEmpty() ? artist : "Unknown Artist");
                item.put("album", album != null && !album.isEmpty() ? album : "Unknown Album");
                item.put("duration", Math.max(0L, duration));
                item.put("dateAdded", dateAdded);
                item.put("filePath", filePath);
                if (albumId > 0) {
                    item.put("albumArtUri", "content://media/external/audio/albumart/" + albumId);
                }
                songs.put(item);
            }
        } catch (Exception ignored) {
        }

        return songs;
    }
}
