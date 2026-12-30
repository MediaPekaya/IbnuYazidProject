package org.pekaya.kalendarnota;

import android.app.job.JobParameters;
import android.app.job.JobService;

/** Semakan setiap jam: makluman untuk telefon yang tidak menerima push Google, dan versi baharu aplikasi. */
public class SemakJob extends JobService {
  @Override public boolean onStartJob(JobParameters p) {
    new Thread(() -> { try { Makluman.semak(getApplicationContext()); } catch (Throwable e) { android.util.Log.w("KalendarNota", String.valueOf(e)); } try { KemasKini.latar(getApplicationContext()); } catch (Throwable e) { android.util.Log.w("KalendarNota", String.valueOf(e)); } jobFinished(p, false); }).start(); return true;
  }
  @Override public boolean onStopJob(JobParameters p) { return false; }
}
