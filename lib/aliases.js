// The aliases this tool creates: name -> what `git <name>` runs.
export const ALIASES = {
  al: 'config --get-regexp ^alias\\.',
  co: 'checkout',
  cb: 'checkout -b',
  ca: 'checkout -a',
  br: 'branch',
  ba: 'branch -a',
  ci: 'commit',
  st: 'status',
  ss: 'status -s',
  ft: 'fetch',
  pl: 'pull',
  ps: 'push',
  psdc: 'config --global push.default current',
  ad: 'add .',
  cm: 'commit -m',
  in: 'init',
  lg: "log --pretty='> %C(red)%h %C(reset)| %C(green)%s%C(reset) | %C(blue)%an%C(reset) - %ar' -10",
  la: 'log --oneline --all --graph',
  rv: 'remote -v',
  df: 'diff'
}
