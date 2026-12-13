import gsap from 'gsap';

export function getTargetInset(containerEl, targetEl) {
  const cRect = containerEl.getBoundingClientRect();
  const tRect = targetEl.getBoundingClientRect();

  return {
    top: Math.max(0, tRect.top - cRect.top),
    right: Math.max(0, cRect.right - tRect.right),
    bottom: Math.max(0, cRect.bottom - tRect.bottom),
    left: Math.max(0, tRect.left - cRect.left),
  };
}

export function formatClipInset(box) {
  return `inset(${box.top.toFixed(2)}px ${box.right.toFixed(2)}px ${box.bottom.toFixed(2)}px ${box.left.toFixed(2)}px round 8px)`;
}

/**
 * Animates a full-container overlay pill using `clip-path: inset(t r b l round 8px)`.
 * Leading edge animates first (duration: 0.25, ease: "power2.out") and trailing edge
 * follows (duration: 0.35, ease: "power2.inOut") for an elastic stretch-and-snap transition.
 */
export function slidePill(
  pillEl,
  containerEl,
  targetEl,
  prevBoxRef,
  axis = 'horizontal',
  animate = true
) {
  if (!pillEl || !containerEl || !targetEl) return;

  const next = getTargetInset(containerEl, targetEl);
  const prev = prevBoxRef.current;

  gsap.killTweensOf(pillEl);

  if (!animate || !prev) {
    pillEl.style.clipPath = formatClipInset(next);
    prevBoxRef.current = next;
    return;
  }

  const proxy = { ...prev };
  const applyClip = () => {
    pillEl.style.clipPath = formatClipInset(proxy);
  };

  gsap.killTweensOf(proxy);

  const tl = gsap.timeline({
    onUpdate: applyClip,
    onComplete: () => {
      prevBoxRef.current = next;
      pillEl.style.clipPath = formatClipInset(next);
    },
  });

  if (axis === 'vertical') {
    const movingDown = next.top >= prev.top;
    const leadingEdge = movingDown ? 'bottom' : 'top';
    const trailingEdge = movingDown ? 'top' : 'bottom';

    tl.to(
      proxy,
      {
        [leadingEdge]: next[leadingEdge],
        left: next.left,
        right: next.right,
        duration: 0.25,
        ease: 'power2.out',
      },
      0
    ).to(
      proxy,
      {
        [trailingEdge]: next[trailingEdge],
        duration: 0.35,
        ease: 'power2.inOut',
      },
      0.03
    );
  } else {
    const movingRight = next.left >= prev.left;
    const leadingEdge = movingRight ? 'right' : 'left';
    const trailingEdge = movingRight ? 'left' : 'right';

    tl.to(
      proxy,
      {
        [leadingEdge]: next[leadingEdge],
        top: next.top,
        bottom: next.bottom,
        duration: 0.25,
        ease: 'power2.out',
      },
      0
    ).to(
      proxy,
      {
        [trailingEdge]: next[trailingEdge],
        duration: 0.35,
        ease: 'power2.inOut',
      },
      0.03
    );
  }

  prevBoxRef.current = next;
}

/**
 * GSAP stagger animation (opacity + upward y-translate) for view/tab entrances.
 */
export function staggerViewEntrance(containerEl) {
  if (!containerEl) return;
  const targets = containerEl.querySelectorAll('[data-stagger]');
  if (targets.length === 0) return;

  gsap.killTweensOf(targets);
  gsap.fromTo(
    targets,
    { opacity: 0, y: 12 },
    {
      opacity: 1,
      y: 0,
      duration: 0.38,
      stagger: 0.045,
      ease: 'power2.out',
      clearProps: 'transform',
    }
  );
}

/**
 * Updates CSS spotlight coordinates (--mx, --my) on glassmorphism cards without re-renders.
 */
export function updateGlassSpotlight(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
}
