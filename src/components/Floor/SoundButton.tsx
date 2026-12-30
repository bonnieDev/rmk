import { toggleRabbitSound, useRabbitSound } from './rabbitSound'

/** Jagged Rabbit's sound, on or off. The words say which, not only the color */
export function SoundButton() {
  const on = useRabbitSound()
  return (
    <button type="button" className={`pill sound${on ? ' is-on' : ''}`} onClick={toggleRabbitSound}>
      Sound: {on ? 'on' : 'off'}
    </button>
  )
}
