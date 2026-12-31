import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getSignalSweepPresentation,
  getSignalSweepCoverMs,
  initialSignalSweepState,
  reduceSignalSweep,
  shouldSignalSweep,
} from '../src/lib/signal-sweep.ts'

const paint = { background: '#080907', foreground: '#ddf46a', label: 'Projects', x: 50, y: 50 }

const startNavigation = (path = '/projects', href = path) =>
  reduceSignalSweep(initialSignalSweepState, {
    type: 'navigation-start',
    path,
    href,
    paint,
  })

test('uses each project’s established colour for the outgoing sweep', () => {
  assert.deepEqual(getSignalSweepPresentation('/projects/layla-ai'), {
    theme: { background: '#003b32', foreground: '#fff8ed', effect: 'beauty-chat' },
    label: 'Layla AI',
  })
  assert.deepEqual(getSignalSweepPresentation('/projects/qeemat'), {
    theme: { background: '#0047ff', foreground: '#ffffff', effect: 'price-chart' },
    label: 'Qeemat',
  })
  assert.deepEqual(getSignalSweepPresentation('/projects/fortyguard'), {
    theme: { background: '#101724', foreground: '#fff3eb', effect: 'thermal' },
    label: 'FortyGuard',
  })
})

test('gives the chat and heatmap time to play before navigation', () => {
  assert.equal(getSignalSweepCoverMs('beauty-chat'), 1280)
  assert.equal(getSignalSweepCoverMs('thermal'), 1190)
  assert.equal(getSignalSweepCoverMs('price-chart'), getSignalSweepCoverMs(undefined))
})

test('route label and palette come from one table', () => {
  const cases = [
    ['/projects', 'Projects', '#ddf46a'],
    ['/travel/almaty', 'Almaty', '#0e2721'],
    ['/travel/new-york', 'Travel', '#0e2721'],
    ['/writing/quiet-death-saas-pricing-power', 'Commentary', '#ddf46a'],
    ['/about', 'About', '#ddf46a'],
    ['/contact', 'Contact', '#ddf46a'],
    ['/', 'Adam Ahsan', '#ddf46a'],
    ['/unknown-route', 'Adam Ahsan', '#ddf46a'],
  ]
  for (const [pathname, label, background] of cases) {
    const presentation = getSignalSweepPresentation(pathname)
    assert.equal(presentation.label, label)
    assert.equal(presentation.theme.background, background)
  }
})

test('sweeps only ordinary navigation to a different route', () => {
  assert.equal(shouldSignalSweep({ destinationPath: '/projects', currentPath: '/', hasModifier: false, target: '', download: false }), true)
  assert.equal(shouldSignalSweep({ destinationPath: '/', currentPath: '/', hasModifier: false, target: '', download: false }), false)
  assert.equal(shouldSignalSweep({ destinationPath: '/projects', currentPath: '/', hasModifier: true, target: '', download: false }), false)
  assert.equal(shouldSignalSweep({ destinationPath: '/projects', currentPath: '/', hasModifier: false, target: '_blank', download: false }), false)
  assert.equal(shouldSignalSweep({ destinationPath: '/projects', currentPath: '/', hasModifier: false, target: '', download: true }), false)
})

test('a navigation sweep covers, waits for the matching pathname, then reveals and finishes', () => {
  const covering = startNavigation()
  assert.equal(covering.status, 'covering')
  assert.equal(covering.target, '/projects')

  const waiting = reduceSignalSweep(covering, { type: 'cover-finished' })
  assert.equal(waiting.status, 'covering')

  const revealing = reduceSignalSweep(waiting, { type: 'pathname', pathname: '/projects' })
  assert.equal(revealing.status, 'revealing')
  assert.equal(revealing.paint, paint)

  const idle = reduceSignalSweep(revealing, { type: 'finish' })
  assert.equal(idle.status, 'idle')
  assert.equal(idle.paint, null)
})

test('a stale reveal timer cannot end a sweep that replaced it', () => {
  const revealing = reduceSignalSweep(startNavigation('/projects'), {
    type: 'pathname',
    pathname: '/projects',
  })
  assert.equal(revealing.status, 'revealing')

  const replacementPaint = { ...paint, label: 'Commentary' }
  const covering = reduceSignalSweep(revealing, {
    type: 'navigation-start',
    path: '/writing',
    paint: replacementPaint,
  })
  assert.equal(covering.status, 'covering')
  assert.equal(covering.target, '/writing')
  assert.equal(covering.paint, replacementPaint)

  // The finish event from the first sweep's timer must not dismiss the new one.
  const stillCovering = reduceSignalSweep(covering, { type: 'finish' })
  assert.equal(stillCovering.status, 'covering')
  assert.equal(stillCovering.target, '/writing')
})

test('a commit from an earlier push does not cancel a newer intent queued behind it', () => {
  // The first navigation finished its cover and was pushed to the router.
  const firstPushed = reduceSignalSweep(startNavigation('/projects'), { type: 'cover-finished' })
  assert.equal(firstPushed.status, 'covering')
  assert.equal(firstPushed.destination, '/projects')

  // The user clicks a second destination before the first route commits.
  const second = reduceSignalSweep(firstPushed, {
    type: 'navigation-start',
    path: '/writing',
    href: '/writing?from=projects',
    paint: { ...paint, label: 'Commentary' },
  })
  assert.equal(second.target, '/writing')
  assert.equal(second.destination, '/writing?from=projects')
  assert.deepEqual(second.staleTargets, ['/projects'])

  // The earlier route commits. It must not dismiss the newer sweep or drop its href.
  const afterStaleCommit = reduceSignalSweep(second, {
    type: 'pathname',
    pathname: '/projects',
  })
  assert.equal(afterStaleCommit.status, 'covering')
  assert.equal(afterStaleCommit.target, '/writing')
  assert.equal(afterStaleCommit.destination, '/writing?from=projects')
  assert.deepEqual(afterStaleCommit.staleTargets, [])

  // The newer destination then commits normally.
  const revealing = reduceSignalSweep(afterStaleCommit, {
    type: 'pathname',
    pathname: '/writing',
  })
  assert.equal(revealing.status, 'revealing')
  assert.equal(revealing.destination, null)
  assert.equal(reduceSignalSweep(revealing, { type: 'finish' }).status, 'idle')
})

test('several superseded pushes commit without cancelling the latest intent', () => {
  const first = reduceSignalSweep(startNavigation('/projects'), { type: 'cover-finished' })
  const second = reduceSignalSweep(first, {
    type: 'navigation-start',
    path: '/writing',
    href: '/writing',
    paint: { ...paint, label: 'Commentary' },
  })
  const third = reduceSignalSweep(second, {
    type: 'navigation-start',
    path: '/about',
    href: '/about',
    paint: { ...paint, label: 'About' },
  })
  assert.deepEqual(third.staleTargets, ['/projects', '/writing'])

  const afterFirst = reduceSignalSweep(third, { type: 'pathname', pathname: '/projects' })
  assert.equal(afterFirst.status, 'covering')
  assert.equal(afterFirst.target, '/about')
  const afterSecond = reduceSignalSweep(afterFirst, { type: 'pathname', pathname: '/writing' })
  assert.equal(afterSecond.status, 'covering')
  assert.deepEqual(afterSecond.staleTargets, [])

  const committed = reduceSignalSweep(afterSecond, { type: 'pathname', pathname: '/about' })
  assert.equal(committed.status, 'revealing')
})

test('a pathname change during a sweep dismisses it', () => {
  const dismissed = reduceSignalSweep(startNavigation('/writing'), {
    type: 'pathname',
    pathname: '/about',
  })
  assert.equal(dismissed.status, 'idle')

  const revealing = reduceSignalSweep(startNavigation('/writing'), {
    type: 'pathname',
    pathname: '/writing',
  })
  assert.equal(revealing.status, 'revealing')
  assert.equal(
    reduceSignalSweep(revealing, { type: 'pathname', pathname: '/about' }).status,
    'idle',
  )
})

test('replay sweeps reveal themselves and never interrupt a navigation', () => {
  const replay = reduceSignalSweep(initialSignalSweepState, {
    type: 'replay-start',
    paint: { ...paint, label: 'Adam Ahsan' },
  })
  assert.equal(replay.status, 'covering')
  assert.equal(replay.target, null)

  const revealing = reduceSignalSweep(replay, { type: 'cover-finished' })
  assert.equal(revealing.status, 'revealing')
  assert.equal(reduceSignalSweep(revealing, { type: 'finish' }).status, 'idle')

  const navigating = startNavigation()
  assert.equal(
    reduceSignalSweep(navigating, { type: 'replay-start', paint }),
    navigating,
  )
})

test('finish and pathname events are ignored outside the state that owns them', () => {
  assert.equal(reduceSignalSweep(initialSignalSweepState, { type: 'finish' }).status, 'idle')
  assert.equal(
    reduceSignalSweep(initialSignalSweepState, { type: 'pathname', pathname: '/about' }).status,
    'idle',
  )
  const covering = startNavigation()
  assert.equal(reduceSignalSweep(covering, { type: 'finish' }), covering)
})
