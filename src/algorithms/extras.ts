import type { Context } from '../engine'
export function recursion(_: number[], t: Context) {
  function solve(n: number, stack: number[]): number {
    const frames = [...stack, n]
    t.state(
      frames,
      [frames.length - 1],
      'Call ' + t.options.name + '(' + n + ').',
    )
    const fib = t.options.name === 'Fibonacci'
    const result =
      n < 2
        ? fib
          ? n
          : 1
        : fib
          ? solve(n - 1, frames) + solve(n - 2, frames)
          : n * solve(n - 1, frames)
    t.state(
      frames,
      [frames.length - 1],
      'Return ' + result + ' from the call with n = ' + n + '.',
    )
    return result
  }
  solve(t.options.target, [])
}
export function coinChange(coins: number[], t: Context) {
  const amount = t.options.target
  const dp = Array(amount + 1).fill(Infinity),
    last = Array(amount + 1).fill(0)
  dp[0] = 0
  for (let sum = 1; sum <= amount; sum++) {
    for (const coin of coins) {
      if (coin <= sum && dp[sum - coin] + 1 < dp[sum]) {
        dp[sum] = dp[sum - coin] + 1
        last[sum] = coin
        t.state(
          dp,
          [sum - coin, sum],
          'Use coin ' +
            coin +
            ' to reach ' +
            sum +
            ' in ' +
            dp[sum] +
            ' coins.',
        )
      }
    }
  }
  const used: number[] = []
  if (dp[amount] !== Infinity)
    for (let n = amount; n; n -= last[n]) used.push(last[n])
  t.state(
    dp,
    [amount],
    dp[amount] === Infinity
      ? 'Amount is unreachable.'
      : 'Minimum coins · ' + dp[amount] + ' (' + used.join(' + ') + ')',
  )
}
export function increasing(a: number[], t: Context) {
  const dp = a.map(() => 1),
    prev = a.map(() => -1)
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < i; j++) {
      if (a[j] < a[i] && dp[j] + 1 > dp[i]) {
        dp[i] = dp[j] + 1
        prev[i] = j
        t.state(
          a,
          [j, i],
          'Extend subsequence at index ' + i + ' to length ' + dp[i] + '.',
        )
      }
    }
  }
  const indices: number[] = []
  for (let i = dp.indexOf(Math.max(...dp)); i >= 0; i = prev[i])
    indices.unshift(i)
  t.state(
    a,
    indices,
    'Longest increasing subsequence · ' + indices.map((i) => a[i]).join(', '),
  )
}
