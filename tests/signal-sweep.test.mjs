import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getSignalSweepPresentation,
  initialSignalSweepState,
  reduceSignalSweep,
  shouldSignalSweep,
} from '../src/lib/signal-sweep.ts'

const paint = { background: '#080907', foreground: '#ddf46a', label: 'Projects', x: 50, y: 50 }

const startNavigation = (path = '/projects') =>
  reduceSignalSweep(initialSignalSweepState, { type: 'navigation-start', path, paint })

test('uses each project’s established colour for the outgoing sweep', () => {
  assert.deepEqual(getSignalSweepPresentation('/projects/layla-ai'), {
    theme: { background: '#003b32', foreground: '#fff8ed' },
    label: 'Layla AI',
  })
  assert.deepEqual(getSignalSweepPresentation('/projects/qeemat'), {
    theme: { background: '#0047ff', foreground: '#ffffff' },
    label: 'Qeemat',
  })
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
