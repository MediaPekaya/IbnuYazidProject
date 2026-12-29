package org.pekaya.kalendarnota;

import android.app.job.JobParameters;
import android.app.job.JobService;

/** Semakan kemas kini setiap jam, untuk telefon yang tidak menerima push Google. */
public class SemakJob extends JobService {
  @Override public boolean onStartJob(JobParameters p) {
    new Thread(() -> { try { Makluman.semak(getApplicationContext()); } catch (Throwable e) { android.util.Log.w("KalendarNota", String.valueOf(e)); } jobFinished(p, false); }).start(); return true;
  }
  @Override public boolean onStopJob(JobParameters p) { return false; }
}
