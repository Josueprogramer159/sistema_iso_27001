// Start the dashboard after forms, export and validation are ready.
const paintControls = renderControls;
renderControls = function () {
  paintControls();
  refreshMetrics();
};
overview();
