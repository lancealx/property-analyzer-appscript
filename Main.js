/**
 * Web app entry points and template utilities.
 */
function doGet(e) {
  if (e && e.parameter) {
    Logger.log("URL parameters received in doGet: " + JSON.stringify(e.parameter));
    var scriptProperties = PropertiesService.getScriptProperties();
    scriptProperties.setProperty('URL_PARAMETERS', JSON.stringify(e.parameter));
  } else {
    Logger.log("No URL parameters received in doGet");
  }

  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('Property Analysis Tool')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .setSandboxMode(HtmlService.SandboxMode.IFRAME);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}
