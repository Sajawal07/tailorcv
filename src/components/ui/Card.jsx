import { motion } from 'framer-motion'

export default function Card({ children, className = '', hover = false, ...props }) {
  return (
    <motion.div
      whileHover={hover ? { y: -4, boxShadow: '0 8px 30px rgba(99,102,241,0.15)' } : {}}
      className={`glass rounded-xl p-6 ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  )
}
