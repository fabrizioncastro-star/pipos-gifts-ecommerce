import { useState } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import './CustomerInfoStep.css'

function CustomerInfoStep({ initialData, onContinue, onBack }) {
  const { t } = useLanguage()
  const [firstName, setFirstName] = useState(initialData?.firstName || '')
  const [lastName, setLastName] = useState(initialData?.lastName || '')
  const [phone, setPhone] = useState(initialData?.phone || '')
  const [email, setEmail] = useState(initialData?.email || '')

  function handleSubmit(e) {
    e.preventDefault()
    onContinue({ firstName, lastName, phone, email })
  }

  return (
    <div className="customer-step">
      <h2>{t('checkout.customer.title')}</h2>
      <p className="customer-intro">{t('checkout.customer.intro')}</p>

      <form className="customer-form" onSubmit={handleSubmit}>
        <div className="customer-row">
          <div>
            <label>{t('checkout.customer.firstName')}</label>
            <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
          </div>
          <div>
            <label>{t('checkout.customer.lastName')}</label>
            <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
          </div>
        </div>

        <label>{t('checkout.customer.phone')}</label>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(773) 555-0123" required />

        <label>{t('checkout.customer.email')}</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />

        <div className="customer-actions">
          <button type="button" className="btn-secondary" onClick={onBack}>{t('checkout.customer.back')}</button>
          <button type="submit" className="btn-continue">{t('checkout.customer.continueBtn')}</button>
        </div>
      </form>
    </div>
  )
}

export default CustomerInfoStep
