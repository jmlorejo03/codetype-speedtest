import { useState } from 'react'
import type { FormEvent } from 'react'
import { languages } from '../data/snippets'
import type { Difficulty, LanguageId, Snippet } from '../types/typing'

interface CustomSnippetModalProps {
  onClose: () => void
  onSave: (snippet: Snippet) => void
}

export function CustomSnippetModal({ onClose, onSave }: CustomSnippetModalProps) {
  const [title, setTitle] = useState('')
  const [language, setLanguage] = useState<LanguageId>('typescript')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [code, setCode] = useState('')
  const [validationMessage, setValidationMessage] = useState('')

  function submitSnippet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim() || !code.trim()) {
      setValidationMessage('Add a title and at least one line of code.')
      return
    }

    onSave({
      id: `custom-${crypto.randomUUID()}`,
      title: title.trim(),
      language,
      difficulty,
      code,
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <section
        aria-labelledby="custom-snippet-title"
        aria-modal="true"
        className="custom-snippet-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="modal-heading">
          <div>
            <span className="drawer-kicker">MAKE IT YOURS</span>
            <h2 id="custom-snippet-title">Custom snippet</h2>
          </div>
          <button aria-label="Close custom snippet form" className="close-button" onClick={onClose} type="button">×</button>
        </div>
        <form className="custom-snippet-form" onSubmit={submitSnippet}>
          <label>
            <span>Snippet title</span>
            <input
              autoFocus
              maxLength={70}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="A useful bit of code"
              value={title}
            />
          </label>
          <div className="form-select-row">
            <label>
              <span>Language</span>
              <select onChange={(event) => setLanguage(event.target.value as LanguageId)} value={language}>
                {languages.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <label>
              <span>Difficulty</span>
              <select onChange={(event) => setDifficulty(event.target.value as Difficulty)} value={difficulty}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>
          </div>
          <label>
            <span>Code</span>
            <textarea
              onChange={(event) => setCode(event.target.value)}
              placeholder={'function sayHello(name: string) {\n  return `Hello, ${name}`;\n}'}
              rows={9}
              spellCheck={false}
              value={code}
            />
          </label>
          {validationMessage && <p className="form-error" role="alert">{validationMessage}</p>}
          <div className="modal-actions">
            <button className="button-secondary" onClick={onClose} type="button">Cancel</button>
            <button className="button-primary" type="submit">Save and practice <span aria-hidden="true">→</span></button>
          </div>
        </form>
      </section>
    </div>
  )
}
