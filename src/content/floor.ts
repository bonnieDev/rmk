/**
 * Timings for getting around the site. Bonnie edits this file; components only
 * read it. See docs/FLOOR-CAMERA.md.
 */
export const floor = {
  /** Jagged Rabbit: ms the page waits, untouched, before he comes */
  idleMs: 18000,
  /** the last seconds of that wait: the cursor counts down and grows into a carrot */
  countdown: 6,
  /**
   * ms. stepOut/stepIn: straight from page to page. drop: the floor falls out
   * from under the page. dive: down a hole. surface: up into the project
   */
  timing: { stepOut: 190, stepIn: 340, drop: 900, dive: 1300, surface: 620 },
}
