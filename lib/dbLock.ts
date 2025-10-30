let chain: Promise<void> = Promise.resolve();

export async function withDbLock<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(() => task());
  chain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}
