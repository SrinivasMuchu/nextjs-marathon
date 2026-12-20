import React from 'react'
import styles from './CreatorsDashboard.module.css'


const faqQuestions = [
    {
        question: "What file formats are supported?",
        answer: "We currently support industry-standard CAD formats including .stp, .step, .iges, .stl, and more. Our platform automatically generates previews for these formats."
    },
    {
        question: "How do I get paid?",
        answer: "You can set a price for each design. When it sells, Marathon keeps a 10% platform fee and pays the rest out to you. Complete KYC in your dashboard so payouts can be processed by the Marathon team."
    },
    {
        question: "Is Marathon-OS free to join?",
        answer: "Yes, creating a profile and sharing your designs is free. We only take a 10% platform fee on paid designs that sell."
    },
    {
        question: "Do my uploads go live straight away?",
        answer: "No. Every upload is reviewed by the Marathon team before it appears in the public library."
    },
    {
        question: "What happens if there’s an IP dispute?",
        answer: "We do not verify or take responsibility for the originality or ownership of CAD files uploaded by users. All intellectual property rights remain with the respective creators or rights holders. In the event of a dispute, it is the responsibility of the parties involved to resolve the matter directly. Marathon-OS does not mediate or assume liability for intellectual property claims."
    },
    

]
function CreatorFAQ() {
  return (
    <div className={styles.shareYourDesignsContainer} style={{background:'linear-gradient(0deg, rgba(255, 255, 255, 0.90) 0%, rgba(255, 255, 255, 0.90) 100%), #5B89FF'}}>
        <h3>Frequently Asked Questions</h3>
        <div style={{display:'flex', flexDirection:'column',gap:'20px',width:'100%', alignItems:'center', justifyContent:'center'}}>
            {faqQuestions.map((item, index) => (
                <div className={styles.faqItem} key={index} style={{background:'white', padding:'10px', borderRadius:'5px'}}>
                    <h3>{item.question}</h3>
                    <p>{item.answer}</p>
                </div>
            ))}
        </div>

    </div>
  )
}

export default CreatorFAQ