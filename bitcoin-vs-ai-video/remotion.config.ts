import { Config } from "@remotion/cli/config";
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
// Linux sandbox: use the preinstalled Chromium instead of downloading chrome-headless-shell.
Config.setBrowserExecutable("/opt/pw-browsers/chromium");
Config.setConcurrency(2);
