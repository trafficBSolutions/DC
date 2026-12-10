import React, { useState, useRef } from 'react';
import emailjs from '@emailjs/browser';
import ReCAPTCHA from 'react-google-recaptcha';
import { getServiceDetails } from '../data/companyData';

const STATUS = { IDLE: 'idle', SENDING: 'sending', SUCCESS: 'success', ERROR: 'error' };

const ServiceRequestModal = ({ service, companies, onClose }) => {
  const [selectedCompany, setSelectedCompany] = useState('');
  const [requestDetails, setRequestDetails] = useState('');
  const [contactInfo, setContactInfo] = useState({ name: '', email: '', phone: '' });
  const [status, setStatus] = useState(STATUS.IDLE);
  const [captchaToken, setCaptchaToken] = useState(null);
  const recaptchaRef = useRef(null);

  const serviceDetails = getServiceDetails()[service] || {
    description: 'Professional service tailored to your needs.',
    requestType: 'Service Request',
    requestPrompt: 'Describe your requirements and preferred timeline',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaToken) return;

    setStatus(STATUS.SENDING);

    const templateParams = {
      service_name: service,
      request_type: serviceDetails.requestType,
      selected_company: selectedCompany,
      client_name: contactInfo.name,
      client_email: contactInfo.email,
      client_phone: contactInfo.phone,
      request_details: requestDetails,
    };

    try {
      await emailjs.send(
        process.env.REACT_APP_EMAILJS_SERVICE_ID,
        process.env.REACT_APP_EMAILJS_TEMPLATE_ID,
        templateParams,
        process.env.REACT_APP_EMAILJS_PUBLIC_KEY
      );
      setStatus(STATUS.SUCCESS);
    } catch {
      setStatus(STATUS.ERROR);
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
    }
  };

  if (status === STATUS.SUCCESS) {
    return (
      <div className="service-modal">
        <div className="modal-content modal-success">
          <div className="success-icon">✓</div>
          <h3>Request Sent!</h3>
          <p>
            Your {serviceDetails.requestType.toLowerCase()} for <strong>{selectedCompany}</strong> has
            been submitted. They'll be in touch with you soon.
          </p>
          <button className="modal-close-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    );
  }

  return (
    <div className="service-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h3>{service}</h3>
          <button onClick={onClose} className="close-btn" aria-label="Close">×</button>
        </div>

        <div className="service-description">
          <p>{serviceDetails.description}</p>
        </div>

        <div className="service-providers">
          <h4>Available Providers:</h4>
          <div className="providers-list">
            {companies.map((company, index) => (
              <span key={index} className="provider-tag">{company.name}</span>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="request-form">
          <h4>Submit {serviceDetails.requestType}</h4>

          <select
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
            required
          >
            <option value="">Select a provider</option>
            {companies.map((company, index) => (
              <option key={index} value={company.name}>{company.name}</option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Full Name"
            value={contactInfo.name}
            onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
            required
          />

          <input
            type="email"
            placeholder="Email"
            value={contactInfo.email}
            onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
            required
          />

          <input
            type="tel"
            placeholder="Phone"
            value={contactInfo.phone}
            onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
            required
          />

          <textarea
            placeholder={serviceDetails.requestPrompt}
            value={requestDetails}
            onChange={(e) => setRequestDetails(e.target.value)}
            rows="4"
            required
          />

          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={process.env.REACT_APP_RECAPTCHA_SITE_KEY}
            onChange={(token) => setCaptchaToken(token)}
            onExpired={() => setCaptchaToken(null)}
            theme="dark"
          />

          {status === STATUS.ERROR && (
            <p className="form-error">Something went wrong. Please try again.</p>
          )}

          <div className="form-buttons">
            <button
              type="submit"
              disabled={!captchaToken || status === STATUS.SENDING}
            >
              {status === STATUS.SENDING ? 'Sending...' : `Submit ${serviceDetails.requestType}`}
            </button>
            <button type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ServiceRequestModal;
