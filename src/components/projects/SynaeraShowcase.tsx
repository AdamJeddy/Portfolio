import Image from 'next/image'
import Link from 'next/link'
import type { ProjectItem } from '@/lib/projects'

const team = [
  {
    area: 'Android app',
    people: [
      { name: 'Mehrin Firdousi', role: 'Team lead, app and server', github: 'MehrinFirdousi' },
      { name: 'Qusai Wael', role: 'App development', github: 'AlbusTheDev' },
    ],
  },
  {
    area: 'Computer vision',
    people: [
      { name: 'Aamir Ali', role: 'Vision model development', github: 'aa055' },
    ],
  },
  {
    area: 'Natural language processing',
    people: [
      { name: 'Adam Ahsan', role: 'NLP model development', github: 'AdamJeddy' },
      { name: 'Ayesha Hassan', role: 'NLP model development', github: 'ayeshajr' },
    ],
  },
  {
    area: 'Model training',
    people: [
      { name: 'Adam Ahsan', role: 'Model training', github: 'AdamJeddy' },
      { name: 'Aamir Ali', role: 'Model training', github: 'aa055' },
    ],
  },
]

const coverage = [
  { name: 'GITEX Global', detail: 'Synaera was presented in Hall 19 at GITEX Global 2023.', href: 'https://www.linkedin.com/posts/ayesha-h2000_gitexglobal-techinnovation-graduationproject-activity-7120064622014926848-CmyE', image: 'gitex-entrance', width: 900, height: 600, alt: 'Visitors entering GITEX Global 2023 beneath the event banners.', imageSource: 'https://focus.hidubai.com/gitex-global-tech-innovations-unveiled/' },
  { name: '42 Abu Dhabi', detail: 'A video spotlight on the project and the team behind it.', href: 'https://www.linkedin.com/posts/42abudhabi_42abudhabi-generation42-signlanguage-activity-7138856667781271552-g4b-', image: '42-abu-dhabi', width: 1080, height: 608, alt: 'Cover of the 42 Abu Dhabi video introducing Synaera.' },
  { name: 'Aletihad', detail: 'A profile of Mehrin and how the team built the prototype.', href: 'https://en.aletihad.ae/news/uae/4465471/innovation-for-inclusivity--budding-programmers-develop-app', image: 'aletihad', width: 600, height: 400, alt: 'Mehrin working at a computer in the Aletihad profile.' },
]

const workflow = [
  { stage: 'Camera', title: 'Capture the signing', detail: 'The Android app streams video of a person signing in American Sign Language.', illustration: 'camera', input: 'Live ASL video' },
  { stage: 'Computer vision', title: 'Recognize the signs', detail: 'The model tracks body and hand keypoints and predicts individual signs. Short labels called glosses represent those signs.', illustration: 'keypoints', input: 'HELLO · HOW · YOU' },
  { stage: 'Language model', title: 'Write the sentence', detail: 'The model turns the sequence of glosses into written English and sends it back to the phone.', illustration: 'sentence', input: '“Hello, how are you?”' },
]

export default function SynaeraShowcase({ project }: { project: ProjectItem }) {
  return (
    <>
      <section className="studio-case-hero synaera-hero" aria-labelledby="case-title">
        <Link className="studio-back studio-label" href="/projects">All projects</Link>
        <div className="synaera-hero-grid">
          <div>
            <p className="studio-label">Team Semaphore / UOWD capstone / 2023</p>
            <h1 id="case-title">{project.title}</h1>
            <p className="studio-case-summary">From signs to sentences.</p>
            <p className="studio-product-lede">Our Android prototype turned a limited set of American Sign Language signs into written English in real time. I worked on model training and helped build the language model.</p>
            <a className="studio-action" href="https://synaera.wixsite.com/home">Original project site <span aria-hidden="true">↗</span></a>
          </div>
          <figure className="synaera-device">
            <Image src="/images/projects/synaera/hero.webp" alt="Synaera’s original app mockup with live translation, chat, and video caption options." width={485} height={778} sizes="(max-width: 768px) 57vw, 390px" priority />
            <div className="synaera-example">
              <p className="studio-label">From the phone camera</p>
              <p>Live ASL signing <span aria-hidden="true">↓</span> Written English</p>
            </div>
            <figcaption>Original app artwork by Team Semaphore</figcaption>
          </figure>
        </div>
      </section>
      <section className="product-feature-section synaera-flow" aria-labelledby="synaera-flow-title">
        <h2 id="synaera-flow-title">How the prototype worked</h2>
        <ol className="synaera-workflow" aria-label="Example of the live signing workflow">
          {workflow.map(step => (
            <li key={step.stage}>
              <Image className="synaera-workflow-art" src={`/images/projects/synaera/flow-${step.illustration}.webp`} width={480} height={400} sizes="(max-width: 768px) 80vw, 26vw" alt="" />
              <p className="studio-label">{step.stage}</p>
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
              <div className="synaera-flow-output">{step.input}</div>
            </li>
          ))}
        </ol>
        <div className="synaera-modes">
          <div><h3>Two-way chat</h3><p>The person speaking could use the phone’s microphone to display a written reply.</p></div>
          <div><h3>Video captions</h3><p>Users could upload a video of someone signing and generate a transcript.</p></div>
        </div>
        <ul className="project-text-links">
          {project.links.map(link => <li key={link.href}><a href={link.href}>{link.label} ↗</a></li>)}
        </ul>
      </section>
      <section className="product-feature-section synaera-team" aria-labelledby="synaera-team-title">
        <h2 id="synaera-team-title">Team Semaphore</h2>
        <div className="synaera-team-grid">
          {team.map(group => (
            <div key={group.area}>
              <h3>{group.area}</h3>
              <ul>
                {group.people.map(person => (
                  <li key={person.github}>
                    <a href={`https://github.com/${person.github}`}>{person.name} <span aria-hidden="true">↗</span></a>
                    <span>{person.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <section className="product-feature-section synaera-coverage" aria-labelledby="synaera-coverage-title">
        <h2 id="synaera-coverage-title">Where Synaera was featured</h2>
        <div className="synaera-award">
          <Image src="/images/projects/synaera/innovation-fair-group.webp" width={1440} height={810} sizes="(max-width: 768px) 87vw, 38vw" alt="Group photo of students and attendees in front of the UOWD Innovation Fair screen, with medals visible in the front rows." />
          <div>
            <strong>First place among 12 computer science capstone projects</strong>
            <a href="https://www.uowdubai.ac.ae/news/uowd-computer-science-students-shine-2023-innovation-fair">UOWD Innovation Fair · 2023 ↗</a>
          </div>
        </div>
        <ul className="synaera-coverage-grid">
          {coverage.map(item => (
            <li key={item.name}>
              <a href={item.href}>
                <Image src={`/images/projects/synaera/${item.image}.webp`} width={item.width} height={item.height} sizes="(max-width: 768px) 87vw, 30vw" alt={item.alt} />
                <h3>{item.name} <span aria-hidden="true">↗</span></h3>
                <p>{item.detail}</p>
              </a>
              {item.imageSource && <a className="synaera-photo-credit" href={item.imageSource}>Event photo via HiDubai ↗</a>}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
