import { ExternalLink, Mail, MessageSquare, PhoneCall, ShieldCheck } from 'lucide-react';

export function UkHelpFooter() {
  return (
    <footer className="help-footer" aria-labelledby="uk-help-heading">
      <div className="container">
        <div className="help-header">
          <ShieldCheck size={22} className="help-icon" aria-hidden="true" />
          <div>
            <h2 id="uk-help-heading" className="help-title">
              Spotted a scam or think you’ve been caught out?
            </h2>
            <p className="help-subtitle">
              Free, official UK contacts — never call back a number given to you in a suspicious message.
            </p>
          </div>
        </div>

        <div className="help-grid">
          <div className="help-card">
            <div className="help-card-top">
              <PhoneCall size={18} aria-hidden="true" />
              <span className="help-number">Call 159</span>
            </div>
            <p className="help-desc">
              Connects you safely to major UK banks if you get an unexpected call claiming to be your bank.
            </p>
          </div>

          <div className="help-card">
            <div className="help-card-top">
              <MessageSquare size={18} aria-hidden="true" />
              <span className="help-number">Forward to 7726</span>
            </div>
            <p className="help-desc">
              Forward suspicious texts (and report scam calls) free of charge to your UK mobile network.
            </p>
          </div>

          <div className="help-card">
            <div className="help-card-top">
              <Mail size={18} aria-hidden="true" />
              <span className="help-number">report@phishing.gov.uk</span>
            </div>
            <p className="help-desc">
              Forward suspicious emails to the National Cyber Security Centre (NCSC) so they can take scam sites down.
            </p>
          </div>

          <div className="help-card">
            <div className="help-card-top">
              <ExternalLink size={18} aria-hidden="true" />
              <a
                href="https://www.actionfraud.police.uk/"
                target="_blank"
                rel="noopener noreferrer"
                className="help-link"
              >
                Action Fraud
              </a>
            </div>
            <p className="help-desc">
              Report fraud or cyber crime in England, Wales &amp; NI online or on <strong>0300 123 2040</strong>. In Scotland, call <strong>101</strong>.
            </p>
          </div>
        </div>

        <p className="footer-note">
          If you have shared bank details or sent money to a scammer, contact your bank immediately using the number on the back of your card or by calling 159.
        </p>
      </div>
    </footer>
  );
}
