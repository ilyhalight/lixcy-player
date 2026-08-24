export class ScrobbleMetaNotFound extends Error {
  status = 404;
  constructor() {
    super("Scrobble meta not found");
  }
}
