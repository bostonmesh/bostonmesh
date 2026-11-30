import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';

import Heading from '@theme/Heading';
import styles from './index.module.css';

const DiscordIcon = () => (
  <svg
    className="discord-icon"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 127.14 96.36"
  >
    <path
      fill="#5865F2"
      d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z"
    />
  </svg>
);

export default function Home() {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Layout
      title={`MeshCore - ${siteConfig.title}`}
    >
      <header className={clsx('hero hero--primary', styles.heroBanner)}>
        <div className="container">
          <Heading as="h1" className="hero__title">
            MeshCore
          </Heading>
          <div className={styles.buttons}>
            <Link
              className="button button--secondary button--lg"
              to="#map-section">
              View Map
            </Link>
            <Link
              className="button button--secondary button--lg"
              to="#contact">
              Get Connected
            </Link>
          </div>
        </div>
      </header>
      <main className="meshcore">
        <section id="repeaters" className="repeaters light-bg">
          <div className="container">
            <h2>What is MeshCore?</h2>
            <div className="about-description">
              <p>MeshCore is a multi-platform system for enabling secure text-based communications utilizing LoRa radio hardware. It can be used for Off-Grid Communication, Emergency Response & Disaster Recovery, Outdoor Activities, Tactical Security including law enforcement, private security and also IoT sensor networks.</p>
              <p><a href="https://meshcore.io/" target="_blank" rel="noopener">Learn more about MeshCore →</a></p>
            </div>
          </div>
        </section>


        <section className="map-section">
          <div className="container">
            <Heading as="h2" id="map-section"><a href="https://live.bostonme.sh/" target="_blank" rel="noopener noreferrer">Live Packet Map</a></Heading>
            <iframe id="meshcore-map-iframe" src="https://live.bostonme.sh/?lat=42.34228&lon=-71.58688&zoom=9&layer=dark&history=off&heat=off&labels=off&nodes=on&legend=off&menu=on&units=mi&history_filter=0" title="meshcore-live-packet-map" width="100%" height="600"></iframe>
          </div>
        </section>


        <section id="services" className="services light-bg">
          <div className="container">
            <h2><Link to="/docs/boston-mesh-services">MeshCore Hosted Services</Link></h2>
            <div className="contact-grid">
              <div className="contact-card">
                <h3><a href="https://live.bostonme.sh/" target="_blank" rel="noopener noreferrer">Live Packet Map</a></h3>
                <p>Fastest way to see active nodes, packet flow, and overall MeshCore activity across the local network in near real time.</p>
              </div>
              <div className="contact-card">
                <h3><a href="https://analyzer.bostonme.sh/#/packets?timeWindow=30" target="_blank" rel="noopener noreferrer">Boston Analyzer</a></h3>
                <p>Live packet analyzer for Boston Mesh traffic. Use it to inspect recent packets, confirm visibility, and spot local activity quickly.</p>
              </div>
              <div className="contact-card">
                <h3><a href="https://healthcheck.bostonme.sh/" target="_blank" rel="noopener noreferrer">MeshCore Health Check</a></h3>
                <p>Generates test codes and checks observer receipts so you can confirm whether your node is getting out into the wider mesh.</p>
              </div>
              <div className="contact-card">
                <h3><Link to="/docs/MeshCore/meshcore-mqtt">MeshCore MQTT</Link></h3>
                <p>Broker setup and connection guide for the Greater Boston Mesh MeshCore MQTT service, including the local broker and dashboard details.</p>
              </div>
            </div>
          </div>
        </section>


        {/* Contact Section */}
        <section className="contact light-bg">
          <div className="container">
            <Heading as="h2" id="contact">Join the Network</Heading>
            <div className="contact-grid">
              {/* MeshCore */}
              <div className="contact-card">
                <h3>MeshCore Radio Settings</h3>
                <div className="radio-settings-table">
                  <table className="radio-table">
                    <tbody>
                      <tr>
                        <td><strong>Preset:</strong></td>
                        <td>USA/Canada (Recommended)</td>
                      </tr>
                      <tr>
                        <td><strong>Frequency:</strong></td>
                        <td>910.525 MHz</td>
                      </tr>
                      <tr>
                        <td><strong>Bandwidth:</strong></td>
                        <td>62.5 kHz</td>
                      </tr>
                      <tr>
                        <td><strong>Spreading Factor:</strong></td>
                        <td>7</td>
                      </tr>
                      <tr>
                        <td><strong>Coding Rate:</strong></td>
                        <td>5</td>
                      </tr>
                      <tr>
                        <td><strong>Advert (Zero Hop):</strong></td>
                        <td>12 hours</td>
                      </tr>
                      <tr>
                        <td><strong>Advert (Flood):</strong></td>
                        <td>48 hours</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="contact-card">
                <h3>MeshCore Channel</h3>
                <p><strong>MeshCore Channel:</strong></p>
                <div className="channel-list">
                  <code className="channel-pill">Public</code>
                  <code className="channel-pill">#ma-mesh</code>
                  <code className="channel-pill">#ma-hc</code>
                  <code className="channel-pill">#chat</code>
                  <code className="channel-pill">#coffee</code>
                  <code className="channel-pill">#emergency</code>
                  <code className="channel-pill">#ice-alert</code>
                  <code className="channel-pill">#jokes</code>
                  <code className="channel-pill">#politics</code>
                  <code className="channel-pill">#test</code>
                  <code className="channel-pill">#weather</code>
                </div>
                <p className="channel-note">New users can start in Public. Once your client is configured, use #ma-mesh for regional chat and #test for node/path testing. See the <a href="https://bostonme.sh/docs/MeshCore/meshcore-channels" target="_blank" rel="noopener noreferrer">MeshCore Channels</a> doc for current channel conventions.</p>
                <p><strong>Discord Server:</strong></p>
                <div className="channel-hash">
                  <a
                    className="discord-link"
                    href="https://discord.gg/MNY9bxvgbC"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <DiscordIcon />
                    <span>discord.gg/MNY9bxvgbC</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>
    </Layout>
  );
}
