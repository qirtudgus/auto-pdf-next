declare module "*.mp3" {
  const src: string;
  export default src;
}

declare global {
  namespace globalThis {
    // eslint-disable-next-line no-var
    var mongoose: {
      conn: mongoose.Connection | null;
      promise: Promise<mongoose.Connection> | null;
    };
  }
}
