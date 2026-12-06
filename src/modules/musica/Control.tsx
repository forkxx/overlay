import type { ControlProps } from '../types'
import type { MusicState } from './index'
import { Field } from '../../components/ui'
import { ShowButton } from '../../components/ListTools'
import { PositionPicker } from '../../components/PositionPicker'

export function MusicControl({ state, update }: ControlProps<MusicState>) {
  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} />
      <Field label="Música">
        <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
      </Field>
      <Field label="Artista">
        <input className="input" value={state.artist} onChange={(e) => update({ artist: e.target.value })} />
      </Field>
      <Field label="Capa (link de imagem, opcional)">
        <input className="input" placeholder="https://…/capa.jpg" value={state.coverUrl} onChange={(e) => update({ coverUrl: e.target.value.trim() })} />
      </Field>
      <Field label="Texto pequeno em cima">
        <input className="input" value={state.label} onChange={(e) => update({ label: e.target.value })} />
      </Field>
      <PositionPicker moduleId="musica" value={state.pos} onChange={(pos) => update({ pos })} />
    </div>
  )
}
