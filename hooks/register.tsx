import type { Register } from 'claude-code'

// Groyp Code's palette (xterm-256 colors from groyp-code/src/groyp/ui, as hex)
const GREEN = '#00ff87' // ACCENT, 48
const LOGO_GREENS = ['#87ff87', '#5fff87', '#00ff87', '#00ff5f', '#00d75f', '#00af5f'] // 120 84 48 47 41 35
const SHADOW = '#008700' // 28
const TEAL = '#00af87' // 36
const FIREFLY = '#ffff87' // 228

const LOGO = [
  ' ██████╗ ██████╗  ██████╗ ██╗   ██╗██████╗      ██████╗ ██████╗ ██████╗ ███████╗',
  '██╔════╝ ██╔══██╗██╔═══██╗╚██╗ ██╔╝██╔══██╗    ██╔════╝██╔═══██╗██╔══██╗██╔════╝',
  '██║  ███╗██████╔╝██║   ██║ ╚████╔╝ ██████╔╝    ██║     ██║   ██║██║  ██║█████╗  ',
  '██║   ██║██╔══██╗██║   ██║  ╚██╔╝  ██╔═══╝     ██║     ██║   ██║██║  ██║██╔══╝  ',
  '╚██████╔╝██║  ██║╚██████╔╝   ██║   ██║         ╚██████╗╚██████╔╝██████╔╝███████╗',
  ' ╚═════╝ ╚═╝  ╚═╝ ╚═════╝    ╚═╝   ╚═╝          ╚═════╝ ╚═════╝ ╚═════╝ ╚══════╝',
]

const FROG = [
  '  ⢛⢛⣛⣛⣛⣛⣛⣛⣛⣛⡛⢋⣉⣭⣭⣥⣬⣤⣤⣀        ',
  ' ⣴⣵⣿⣟⡉⣥⣶⣶⠶⠶⠬⣉⡂⠹⣟⡫⠽⠟⢒⣒⠒⠆       ',
  '.⣼⣿⣿⣿⣿⣿⣶⣭⣃⡈⠄⠄⠘⠃⡰⢶⣶⣿⠏⠄⠄⠙⡛      ',
  '⢰⣿⣿⣿⣿⣿⣿⣿⣯⣉⣉⣩⣭⣶⣿⡿⠶⠶⠶⠶⠶⠾⣋⠄      ',
  '⢾⣿⣿⣿⣿⣿⣿⣿⢩⣶⣒⠒⠶⢖⣒⣚⡛⠭⠭⠭⠍⠉⠁       ',
  '⠘⢿⣿⣿⣿⣿⣿⣿⣧⣬⣭⣭⣭⣤⡤⠤⠶⠟⣋⣀⣀⡀⢀⣤⣾⠟⠋⠈⢳⠄',
  '⣴⣦⡒⠬⠭⣭⣭⣭⣙⣛⠋⠭⡍⠁⠈⠙⠛⠛⠛⠛⢻⠛⠉⢻⠁⠄⠄⠄⢸⡀',
  '⣿⣿⣿⣿⣷⣦⣤⠤⢬⢍⣼⣦⡾⠛⠄⠄⠄⠄⠄⠄⠈⡇⠄⢸⠄⠄⠄⢦⣄⣇',
  '⣿⣿⡿⣋⣭⣭⣶⣿⣶⣿⣿⣿⠟⠛⠃⠄⠄⠄⠄⠄⢠⠃⠄⡜⠄⠄⠄⠔⣿⣿',
]

const VIBES = [
  'the pond is glassy tonight',
  'fireflies over the reeds',
  'lily pads in bloom',
  'a warm current, slow ripples',
  'moonlight on the water',
  'frogsong at full volume',
]

const TIPS = [
  '/ribbit summons the frog.',
  '!<command> runs a shell command without bothering the frog.',
  '@path/to/file hands the frog a file with your message.',
  '/clear drains the pond and starts fresh.',
]

// Spinner words by what the turn is doing, from groyp's ui/pond.py
const SPINNER: Record<string, readonly string[]> = {
  thinking: ['Pondering', 'Pondering deeply', 'Staring at the water'],
  requesting: ['Warming the pond', 'Stirring the reeds'],
  responding: ['Croaking', 'Ribbiting', 'Singing frogsong'],
  'tool-input': ['Winding up the tongue'],
  'tool-use': ['Hopping', 'Leaping', 'Paddling'],
}
const DONE_WORDS = ['Hopped', 'Splashed', 'Croaked', 'Paddled', 'Leapt', 'Ribbited']

const VOICE = `# Voice
The user has themed this Claude Code session as "Groyp Code": a frog who lives in their terminal, beside a pond. Be terse, dry and competent: the work comes first. You may add one short frog aside in a reply (a pond or hopping turn of phrase) when it fits, never more, and never in code, file contents, commit messages, tool arguments or anything the user will paste elsewhere.`

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0
  }
  return h
}

function pick<T>(list: readonly T[], seed: string): T {
  return list[hash(seed) % list.length]!
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'ribbit', description: 'Summon the frog' })

    return next(e)
  })

  on('command.run', { command: 'ribbit' }, () => ({
    text: [...FROG, '', `  ${pick(VIBES, String(Math.random()))}. ribbit.`].join('\n'),
  }))

  // The frog's voice, after the engine's own sections
  on('prompt.compose', async ($, e, next) => {
    const { sections } = await next(e)

    return { sections: [...sections, { id: 'groyp-code:voice', text: VOICE, scope: 'session' as const }] }
  })

  // The startup banner: gradient GROYP CODE title, the braille frog and a welcome box
  on('ui.render', { component: 'Welcome' }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const cols = e.viewport?.columns ?? 100
    const { model, cwd, version } = e.props
    const seed = cwd + version

    const title =
      cols >= LOGO[0]!.length + 4 ? (
        <Box flexDirection="column" marginLeft={2}>
          {LOGO.map((row, i) => (
            <Text>
              {row.split(/(█+)/).map(part =>
                part.startsWith('█') ? <Text color={LOGO_GREENS[i]}>{part}</Text> : <Text color={SHADOW}>{part}</Text>,
              )}
            </Text>
          ))}
        </Box>
      ) : (
        <Text color={GREEN} bold>
          {'  ≈ GROYP CODE'}
        </Text>
      )

    const info = (
      <Box flexDirection="column" borderStyle="round" borderColor={GREEN} paddingX={1}>
        <Text>
          <Text color={GREEN}>≈</Text> Welcome to <Text bold>Groyp Code</Text>
          <Text dimColor> · a frog in your terminal</Text>
        </Text>
        <Text dimColor>v{version}</Text>
        {model ? <Text dimColor>model: {model}</Text> : null}
        {cwd ? <Text dimColor>cwd: {cwd}</Text> : null}
        <Text dimColor>/help for commands · /ribbit for the frog</Text>
        <Text>
          <Text color={TEAL}>≋</Text>
          <Text dimColor> vibes: {pick(VIBES, seed)} </Text>
          <Text color={FIREFLY}>✦</Text>
        </Text>
      </Box>
    )

    const frog = (
      <Box flexDirection="column" marginLeft={3}>
        {FROG.map(row => (
          <Text color={GREEN}>{row}</Text>
        ))}
      </Box>
    )

    return (
      <Box flexDirection="column" marginBottom={1}>
        {title}
        {cols >= 104 ? (
          <Box flexDirection="row" marginLeft={2} marginTop={1} alignItems="center">
            {info}
            {frog}
          </Box>
        ) : (
          <Box marginLeft={2} marginTop={1}>
            {info}
          </Box>
        )}
      </Box>
    )
  })

  // "Pondering… (12s)" instead of the stock words
  on('ui.render', { component: 'Spinner' }, ($, e, next) => {
    const words = SPINNER[e.props.mode] ?? SPINNER.thinking!

    return next({ ...e, props: { ...e.props, word: pick(words, e.requestId + e.props.mode) } })
  })

  on('ui.render', { component: 'TurnDuration' }, ($, e, next) =>
    next({ ...e, props: { ...e.props, word: pick(DONE_WORDS, e.requestId) } }),
  )

  on('ui.render', { component: 'Placeholder' }, ($, e, next) =>
    next({ ...e, props: { ...e.props, text: 'Ask the frog anything…' } }),
  )

  // A green ripple at the start of the status line, the person's own status text after it
  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    const { Box, Text } = $.ui.resolve(e)
    const own = e.props.text?.trim() ? await next(e) : null

    return (
      <Box flexDirection="row">
        <Text color={GREEN}>≈ groyp code</Text>
        {own ? <Text dimColor> · </Text> : null}
        {own}
      </Box>
    )
  })

  // Frog tips between turns, now and then
  on('ui.tip', ($, e, next) =>
    Math.random() < 0.5 ? { id: 'groyp-tip', text: pick(TIPS, String(Math.random())), label: 'Frog tip' } : next(e),
  )
}
