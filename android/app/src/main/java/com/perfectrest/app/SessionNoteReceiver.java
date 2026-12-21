package com.perfectrest.app;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Recoge la valoración del aviso al despertar: «Correcto» o «Incorrecto»
 * (en ese periodo no se durmió), de un toque y sin más aclaración.
 *
 * No toca la sesión: a esta hora la app lleva horas cerrada y la noche sólo
 * existe como hueco en la cola del servicio. La valoración queda guardada
 * junto al intervalo del hueco y la capa web la adjunta a la sesión en cuanto
 * se abre; si la evaluación descartó ese hueco, la web crea con ella la
 * sesión para que el historial conserve todo lo detectado.
 */
public class SessionNoteReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        boolean correct = SleepMonitorService.ACTION_CONFIRM_NIGHT.equals(action);
        boolean incorrect = SleepMonitorService.ACTION_ADD_NOTE.equals(action);
        if (!correct && !incorrect) return;

        long start = intent.getLongExtra(SleepMonitorService.EXTRA_START, 0L);
        long end = intent.getLongExtra(SleepMonitorService.EXTRA_END, 0L);
        if (end <= start) return;

        String saved = correct ? SleepMonitorService.NOTE_CORRECT : SleepMonitorService.NOTE_INCORRECT;
        SleepMonitorService.addNote(context, start, end, saved);

        // Se rehace el aviso con la valoración a la vista y sin botones.
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) return;
        try {
            manager.notify(
                SleepMonitorService.SUMMARY_NOTIFICATION_ID,
                SleepMonitorService.buildSummary(context, start, end, saved)
            );
        } catch (SecurityException e) {
            /* sin permiso de notificaciones la valoración ya está guardada */
        }
    }
}
