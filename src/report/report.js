// Behaviour for the stand-alone project report pages. Kept out of the HTML
// because the site's Content-Security-Policy allows no inline scripts.
import '@fontsource-variable/martian-mono/wdth.css'
import '@fontsource-variable/instrument-sans/wdth.css'
import './report.css'

const GLOSSARY = [
  ['ACK', 'Acknowledgement'], ['ACL', 'Access Control List'], ['ACI', 'Application Centric Infrastructure'],
  ['APIPA', 'Automatic Private IP Addressing'], ['ARP', 'Address Resolution Protocol'], ['BDR', 'Backup Designated Router'],
  ['BLK', 'Blocking (STP port state)'], ['BPDU', 'Bridge Protocol Data Unit'], ['CDP', 'Cisco Discovery Protocol'],
  ['CIDR', 'Classless Inter-Domain Routing'], ['CLI', 'Command-Line Interface'], ['DAI', 'Dynamic ARP Inspection'],
  ['DB', 'Database'], ['DHCP', 'Dynamic Host Configuration Protocol'], ['DIST', 'Distribution (switch)'],
  ['DNS', 'Domain Name System'], ['DORA', 'Discover, Offer, Request, Acknowledge'], ['DR', 'Designated Router'],
  ['DTP', 'Dynamic Trunking Protocol'], ['ECMP', 'Equal-Cost Multi-Path'], ['EVPN', 'Ethernet Virtual Private Network'],
  ['Fa', 'FastEthernet (100 Mbit/s port)'], ['FCS', 'Frame Check Sequence'], ['FIN', 'Finance'],
  ['FWD', 'Forwarding (STP port state)'], ['giaddr', 'Gateway IP address (DHCP relay field)'],
  ['Gi', 'GigabitEthernet (1000 Mbit/s port)'], ['HR', 'Human Resources'], ['HSRP', 'Hot Standby Router Protocol'],
  ['HTTP', 'HyperText Transfer Protocol'], ['ICMP', 'Internet Control Message Protocol'],
  ['IEEE', 'Institute of Electrical and Electronics Engineers'], ['IOS', 'Internetwork Operating System'],
  ['IP', 'Internet Protocol'], ['IT', 'Information Technology'], ['LACP', 'Link Aggregation Control Protocol'],
  ['LAN', 'Local Area Network'], ['LLDP', 'Link Layer Discovery Protocol'], ['MAC', 'Media Access Control'],
  ['MOTD', 'Message Of The Day'], ['NTP', 'Network Time Protocol'], ['OPS', 'Operations'],
  ['OSI', 'Open Systems Interconnection'], ['OSPF', 'Open Shortest Path First'], ['PAgP', 'Port Aggregation Protocol'],
  ['PC', 'Personal Computer'], ['PDU', 'Protocol Data Unit'], ['PoE', 'Power over Ethernet'],
  ['Po', 'Port-channel (EtherChannel bundle)'], ['PT', 'Packet Tracer'], ['PVID', 'Port VLAN Identifier'],
  ['PVST+', 'Per-VLAN Spanning Tree Plus'], ['RSA', 'Rivest–Shamir–Adleman (key algorithm)'],
  ['RSTP', 'Rapid Spanning Tree Protocol'], ['SPAN', 'Switched Port Analyzer'], ['SRV', 'Server'],
  ['SSH', 'Secure Shell'], ['STP', 'Spanning Tree Protocol'], ['SU / SD', 'Layer 2 port-channel In use / Down'],
  ['SVI', 'Switched Virtual Interface'], ['TCP', 'Transmission Control Protocol'], ['TTL', 'Time To Live'],
  ['UDP', 'User Datagram Protocol'], ['URL', 'Uniform Resource Locator'], ['VIP', 'Virtual IP address'],
  ['VLAN', 'Virtual Local Area Network'], ['VTP', 'VLAN Trunking Protocol'],
  ['VTY', 'Virtual Teletype (remote login lines)'], ['VXLAN', 'Virtual Extensible LAN'],
  ['802.1Q', 'IEEE standard for VLAN tagging on trunks'], ['802.1AX', 'IEEE standard for link aggregation (LACP)'],
  ['/24, /30', 'Prefix length: 24 or 30 network bits (masks 255.255.255.0 and .252)'],
]

function buildGlossary() {
  const list = document.getElementById('gl')
  if (!list) return
  for (const [term, meaning] of GLOSSARY) {
    const row = document.createElement('div')
    const dt = document.createElement('dt')
    const dd = document.createElement('dd')
    dt.textContent = term
    dd.textContent = meaning
    row.append(dt, dd)
    list.append(row)
  }
}

// On narrow screens .stack tables turn into cards; each cell shows its column name.
function labelStackedCells() {
  for (const table of document.querySelectorAll('table.stack')) {
    const head = table.rows[0]?.cells
    if (!head) continue
    for (const row of table.tBodies[0]?.rows || []) {
      let col = 0
      for (const cell of row.cells) {
        cell.dataset.l = head[col]?.textContent || ''
        col += cell.colSpan
      }
    }
  }
}

function wireCopyButtons() {
  for (const button of document.querySelectorAll('button[data-c]')) {
    button.addEventListener('click', async () => {
      const text = button.parentElement.nextElementSibling.textContent
      try {
        await navigator.clipboard.writeText(text)
        button.textContent = 'Copied'
      } catch {
        button.textContent = 'Select and copy'
      }
      setTimeout(() => { button.textContent = 'Copy' }, 1800)
    })
  }
}

// Screenshots open full size in a dialog.
function wireLightbox() {
  const dialog = document.querySelector('.lightbox')
  if (!dialog) return
  const big = dialog.querySelector('img')
  const caption = dialog.querySelector('p')
  for (const img of document.querySelectorAll('main figure img')) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'zoom'
    button.setAttribute('aria-label', `Enlarge screenshot: ${img.alt}`)
    img.replaceWith(button)
    button.append(img)
    button.addEventListener('click', () => {
      big.src = img.currentSrc || img.src
      big.alt = img.alt
      caption.textContent = img.closest('figure')?.querySelector('figcaption')?.textContent || img.alt
      dialog.showModal()
    })
  }
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close()
  })
}

function wireShiftToggle() {
  const button = document.querySelector('[data-shift-toggle]')
  if (!button) return
  const label = () => {
    const night = document.documentElement.dataset.shift !== 'day'
    button.setAttribute('aria-label', night ? 'Switch to day shift (light colours)' : 'Switch to night shift (dark colours)')
    button.title = night ? 'Day shift' : 'Night shift'
  }
  label()
  button.addEventListener('click', () => {
    const next = document.documentElement.dataset.shift === 'day' ? 'night' : 'day'
    try {
      localStorage.setItem('shift', next)
    } catch {
      // private mode: the choice lasts for this visit
    }
    document.documentElement.dataset.shift = next
    label()
  })
}

function trackProgressAndSection() {
  const bar = document.querySelector('.scan-progress')
  const links = [...document.querySelectorAll('.report-nav a')]
  const onScroll = () => {
    const range = document.documentElement.scrollHeight - window.innerHeight
    const done = range > 0 ? Math.min(1, window.scrollY / range) : 0
    bar?.style.setProperty('--p', `${(done * 100).toFixed(2)}%`)
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        for (const link of links) {
          const current = link.hash === `#${entry.target.id}`
          if (current) {
            link.setAttribute('aria-current', 'true')
            // Keep the current tab in view on narrow screens, without moving the page.
            const strip = link.parentElement
            const offset = link.getBoundingClientRect().left - strip.getBoundingClientRect().left
            strip.scrollTo({ left: strip.scrollLeft + offset - (strip.clientWidth - link.offsetWidth) / 2 })
          } else {
            link.removeAttribute('aria-current')
          }
        }
      }
    },
    { rootMargin: '-35% 0px -60% 0px' },
  )
  for (const section of document.querySelectorAll('main section[id]')) observer.observe(section)
}

buildGlossary()
labelStackedCells()
wireCopyButtons()
wireLightbox()
wireShiftToggle()
trackProgressAndSection()
