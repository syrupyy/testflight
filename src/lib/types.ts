export interface BuildIPAData {
  sha256: string;
  size: number;
  cdnUrl: string;
  innerTimestamp: string;
  appName: string;
  bundleIdentifier: string;
  bundleDisplayName: string;
  bundleName: string;
  bundleShortVersionString: string;
  bundleVersion: string;
  minimumOSVersion: string;
  platformVersion: string;
}

export interface BuildData {
  id: string;
  title: string;
  identifier: string;
  version: string;
  user: number;
  available: boolean | null;
  ipa: BuildIPAData | null;
}
