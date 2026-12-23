import { describe, expect, it } from 'vitest'
import { guessEmoji, medal, moodEmoji } from './emoji'

describe('이모지', () => {
  it('목표명으로 자동 선택', () => {
    expect(guessEmoji('아침 러닝')).toBe('🏃')
    expect(guessEmoji('헬스장 출석')).toBe('🏋️')
    expect(guessEmoji('코어 스트레칭')).toBe('🧘')
    expect(guessEmoji('계단 오르기')).toBe('🪜')
    expect(guessEmoji('뭔가 새로운 것')).toBe('🔥')
  })
  it('진행률·메달', () => {
    expect(moodEmoji(0)).toBe('😴')
    expect(moodEmoji(100)).toBe('🏆')
    expect(medal(85)).toBe('🥈')
    expect(medal(null)).toBe('')
  })
})
