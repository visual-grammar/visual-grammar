/* Builds dist/ once before the tests that read it. */
import { build } from '../../tools/build.ts';

export default async function setup(): Promise<void> {
  await build();
}
