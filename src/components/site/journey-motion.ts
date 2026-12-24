import { gsap, MOTION_OK, ScrollTrigger } from "@/components/motion/gsap";

// How long each leg of the route takes, and how long the packet waits at each station, in seconds at full pace.
const legs = [1, 1, 2.2, 1.7], waits = [0.25, 0.35, 0.35, 0.7];

/**
 * Scrolling says how far the story should be. The story then walks there smoothly and never runs, so a fast flick
 * of the wheel or thumb cannot turn it into a blur.
 */
function walk(trip: gsap.core.Timeline, scroll: ScrollTrigger.Vars, place = (progress: number) => progress * trip.duration()) {
  let goal = 0;
  const step = (_: number, delta: number) => {
    const gap = goal - trip.time(), most = Math.min(delta, 100) / 1000;
    if (Math.abs(gap) < 0.002) { trip.time(goal); gsap.ticker.remove(step); } else trip.time(trip.time() + gsap.utils.clamp(-most, most, gap * (1 - Math.exp(-delta / 250))));
  };
  const aim = ({ progress }: ScrollTrigger) => { goal = place(progress); gsap.ticker.add(step); };
  ScrollTrigger.create({ ...scroll, onUpdate: aim, onRefresh: aim });
  return () => gsap.ticker.remove(step);
}


/** Brings the drawing to life. Returns what puts everything back. */
export function startJourney(root: HTMLElement, setActive: (step: number) => void, count: number) {
  const context = gsap.context(() => {
    const media = gsap.matchMedia(root), find = gsap.utils.selector(root);
    const travel = (lines: Element[]) => {
      const packet = find("[data-packet]"), pieces = find("[data-piece]"), drawn = find<SVGPathElement>("[data-leg]"), halos = find("[data-halo]"), arrivals = [0];
      // The lights follow the packet itself, not the scrolling.
      const trip = gsap.timeline({ paused: true, defaults: { ease: "none" }, onUpdate() { if (lines.length) setActive(arrivals.findLastIndex((arrival) => this.time() >= arrival - 0.001)); } });
      gsap.set(packet, { x: 84, y: 214 });
      gsap.set(pieces, { opacity: 0 });
      let now = 0;
      legs.forEach((seconds, index) => {
        const path = drawn[index]!, move = { motionPath: path, duration: seconds, ease: "sine.inOut" };
        now += waits[index]!;
        trip.to(packet, move, now).fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: seconds, ease: "sine.inOut" }, now);
        if (lines[index]) trip.fromTo(lines[index], { scaleY: 0 }, { scaleY: 1, duration: seconds, ease: "sine.inOut" }, now);
        if (index === 3) pieces.forEach((piece, place) => trip.set(piece, { opacity: 1 }, now + 0.22 * (place + 1)).to(piece, move, now + 0.22 * (place + 1)));
        now += seconds;
        arrivals.push(now);
        if (halos[index]) trip.from(halos[index], { attr: { r: 0 }, duration: 0.3, ease: "power2.out" }, now);
        if (index === 2) trip.to(packet, { y: 212, duration: waits[3]! - 0.1 }, now + 0.05); // up through the server, where the page is found
      });
      // Back home: the packets drop into the phone and the page appears line by line.
      [...packet, ...pieces].forEach((piece, place) => trip.to(piece, { y: 188, opacity: 0, duration: 0.25 }, now + 0.05 + 0.22 * place));
      trip.from(find("[data-page] > *"), { opacity: 0, duration: 0.15, stagger: 0.15 }, now + 0.2);
      trip.to({}, { duration: 0.35 });
      return { trip, arrivals };
    };

    // Large screens: the scene holds still while scrolling moves the message along. CSS does the holding (see .journey),
    // so the page has its full height from the start, and links and the Back button land in the right place.
    media.add(`(min-width: 1024px) and (min-height: 600px) and ${MOTION_OK}`, () => {
      setActive(0);
      const stop = walk(travel(find("[data-line]")).trip, { trigger: "[data-hold]", start: "top top", end: "bottom bottom" });
      return () => { stop(); setActive(count); };
    });
    // Phones and tablets held upright: the drawing stays in view (see .journey-grid) and the packet arrives as its step comes up below.
    media.add(`(max-width: 1023.98px) and (orientation: portrait) and ${MOTION_OK}`, () => {
      setActive(0);
      const { trip, arrivals } = travel(find("[data-line]")), last = count - 1;
      const stop = walk(trip, { trigger: "[data-steps]", start: "top 85%", endTrigger: "[data-steps] > li:last-child", end: "top 85%" }, (progress) => { if (progress === 1) return trip.duration(); const at = progress * last, index = Math.floor(at); return gsap.utils.interpolate(arrivals[index]!, arrivals[index + 1]!, at - index); });
      return () => { stop(); setActive(count); };
    });
    // On its side a phone has no room for both, so the packet makes its trip while the drawing is on screen.
    media.add(`(max-width: 1023.98px) and (orientation: landscape) and ${MOTION_OK}`, () => walk(travel([]).trip, { trigger: "[data-art]", start: "top 60%", end: "top 20%" }));
    // Closing the notice moves the page up, so measure the scroll positions again.
    const measure = () => requestAnimationFrame(() => ScrollTrigger.refresh());
    window.addEventListener("nt-notice", measure);
    return () => window.removeEventListener("nt-notice", measure);
  }, root);
  return () => context.revert();
}
