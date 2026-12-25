import { SETTLE, curve, gsap } from './motion';
import { PAGE } from './opening';
import { calm, find, findAll } from './page';

/** Seconds: when the first trip starts, once the map has unfolded, and how long each one takes. */
const START = PAGE + 1.2;
const TRIP = 5;

const panels = findAll('.panel');
const trips = panels.length;

/**
 * One trip to the next city. A vehicle is drawn in both cities, leaving one and arriving in the other,
 * and every tween here moves the two drawings together.
 */
function trip(i: number) {
  const ride = `[data-ride="${i}"]`;
  const leaves = i === trips - 1;
  const drive = TRIP - 0.8;
  const timeline = gsap
    .timeline()
    .set(ride, { opacity: 1 }, 0)
    .fromTo(
      `${ride} .flip`,
      { transformPerspective: 500, rotationY: -90 },
      { rotationY: 0, duration: 0.34, ease: SETTLE },
      0,
    );

  if (leaves) {
    // Into the tunnel, towards the next city.
    timeline
      .fromTo(
        ride,
        { xPercent: 0 },
        { xPercent: 115, duration: drive - 0.16, ease: curve(0.5, 0, 0.8, 0.6) },
        0.4,
      )
      .to(ride, { opacity: 0, duration: 0.16 }, 0.24 + drive);
  } else {
    timeline
      .fromTo(ride, { xPercent: 0 }, { xPercent: 100, duration: drive, ease: curve(0.5, 0, 0.4, 1) }, 0.4)
      .to(`${ride} .flip`, { rotationY: 90, duration: 0.3, ease: curve(0.6, 0, 0.9, 0.5) }, TRIP - 0.3)
      .set(ride, { opacity: 0 }, TRIP);
  }

  if (find(ride).querySelector('.flies')) {
    const up = drive * 0.365;
    const down = drive * 0.442;
    timeline
      .to(
        `${ride} .flies`,
        { y: () => panels[0].offsetHeight * -0.42, duration: up, ease: curve(0.4, 0, 0.3, 1) },
        1.05,
      )
      .to(`${ride} .flies`, { y: 0, duration: down, ease: curve(0.6, 0, 0.5, 1) }, 1.05 + up)
      .to(
        `${ride} .flies svg`,
        {
          keyframes: [
            { rotation: -20, duration: up * 0.37 },
            { rotation: -2, duration: up * 0.63 },
            { rotation: 14, duration: down * 0.435 },
            { rotation: 0, duration: down * 0.48 },
          ],
        },
        1.05,
      );
  }
  return timeline;
}

/** The little burst when a new vehicle appears. */
const sparkle = (city: number) =>
  gsap
    .timeline()
    .set(`[data-sparkles="${city}"]`, { opacity: 1 }, 0.08)
    .fromTo(`[data-sparkles="${city}"]`, { scale: 0.25 }, { scale: 1, duration: 0.4, ease: SETTLE }, 0.08)
    .to(`[data-sparkles="${city}"]`, { scale: 1.12, opacity: 0, duration: 0.49 }, 0.48);

if (!calm) {
  const journey = gsap.timeline({ delay: START, repeat: -1 });
  for (let i = 0; i < trips; i++) {
    journey.add(trip(i), i * TRIP);
    if (i > 0) journey.add(sparkle(i), i * TRIP - 0.12);
  }
  // Nothing drives while the map is out of view.
  new IntersectionObserver((entries) => {
    journey.paused(!entries.at(-1)!.isIntersecting);
  }).observe(find('.map'));
}
