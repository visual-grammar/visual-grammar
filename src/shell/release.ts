/** A build of the site, as the build stamps it into the shell and into
    release.json (decision #25): the number kept in package.json, and the commit
    it was built from, which is null in a local build. */
export interface Release {
  readonly version: string;
  readonly commit: string | null;
}
