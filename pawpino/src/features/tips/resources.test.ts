import { RESOURCES, resourcesFor, thumbnailUrl } from './resources'

it('every link is https and every video has a YouTube id', () => {
  for (const r of RESOURCES) {
    expect(r.url).toMatch(/^https:\/\//)
    if (r.type === 'video') expect(r.youtubeId).toBeTruthy()
  }
})

it('shows pet-specific and all-pet links, and nothing for another kind', () => {
  const rabbitVideos = resourcesFor('rabbit', 'video').map((r) => r.id)
  expect(rabbitVideos).toContain('yt-rabbit-health-check')
  expect(rabbitVideos).toContain('yt-vet-health-checks')
  expect(rabbitVideos).not.toContain('yt-nails')
  expect(resourcesFor('parrot', 'video').map((r) => r.id)).toEqual(expect.arrayContaining(['yt-vet-health-checks', 'yt-DZpxZt2Si8I', 'yt-OnPE460DREQ', 'yt-Q8sP6Jz2vv8']))
  expect(resourcesFor('parrot', 'video').map((r) => r.id)).not.toContain('yt-nails')
})

it('lists dated news first', () => {
  expect(resourcesFor('dog', 'news')[0].date).toBe('2026-12-08')
})

it('builds the thumbnail url', () => {
  expect(thumbnailUrl('abc')).toBe('https://img.youtube.com/vi/abc/hqdefault.jpg')
})

it('mixes tips with a video, blog and news in turn, keeping tip order', async () => {
  const { mixFeed } = await import('./resources')
  const res = (id: string, type: 'video' | 'blog' | 'news') => ({ id, type, title: id, source: 's', url: 'https://x', pets: ['all' as const] })
  const feed = mixFeed(['t1', 't2', 't3', 't4', 't5', 't6'], [res('v', 'video'), res('b', 'blog'), res('n', 'news'), res('v2', 'video')])
  expect(feed.map((f) => (f.kind === 'tip' ? f.tip : f.resource.id))).toEqual(['t1', 't2', 'v', 't3', 't4', 'b', 't5', 't6', 'n', 'v2'])
})

it('finds food and training links per pet, and none for another kind', async () => {
  const { resourcesInCategory } = await import('./resources')
  const ids = (k: Parameters<typeof resourcesInCategory>[0], c: Parameters<typeof resourcesInCategory>[1]) => resourcesInCategory(k, c).map((r) => r.id)
  expect(ids('rabbit', 'food')).toContain('petmd-what-rabbits-eat')
  expect(ids('rabbit', 'food')).not.toContain('yt-SGQlCClddMw')
  expect(ids('cat', 'food')).toContain('yt-SGQlCClddMw')
  expect(ids('parrot', 'training')).toContain('yt-N1VH2-pe6mA')
  expect(ids('dog', 'training')).not.toContain('yt-DIExKWE2lcg')
})
