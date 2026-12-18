// STEP 12 · THE HEADSET CHECK: ask whether this device can do VR; if it can, add body.spatial
// written without ?. so old browsers don't break
// only browsers that have WebXR have navigator.xr
if ("xr" in navigator && navigator.xr.isSessionSupported) {
  // it answers later (a promise), so .then waits for the answer
  navigator.xr.isSessionSupported("immersive-vr").then(function (ok) {
    if (ok) {
      document.body.classList.add("spatial");
    }
  }).catch(function () {
    // no answer: stay flat
  });
}
