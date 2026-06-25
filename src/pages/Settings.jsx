import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { User, Mail, Lock, Trash2 } from 'lucide-react'
import Sidebar, { MobileNav } from '../components/layout/Sidebar'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import { useAuth } from '../hooks/useAuth'
import { getDisplayName, isValidEmail } from '../utils/helpers'

export default function Settings() {
  const navigate = useNavigate()
  const { user, profile, updateProfile, updatePassword, deleteAccount } = useAuth()

  const [fullName, setFullName] = useState(profile?.full_name || getDisplayName(user, profile))
  const [email, setEmail] = useState(user?.email || '')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    if (!fullName.trim()) return toast.error('Name cannot be empty')
    if (!isValidEmail(email)) return toast.error('Invalid email address')

    setSavingProfile(true)
    try {
      await updateProfile({ full_name: fullName })
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.message || 'Failed to update profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (newPassword.length < 6) return toast.error('Password must be at least 6 characters')
    if (newPassword !== confirmPassword) return toast.error('Passwords do not match')

    setSavingPassword(true)
    try {
      await updatePassword(newPassword)
      toast.success('Password updated!')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      toast.error(err.message || 'Failed to update password')
    } finally {
      setSavingPassword(false)
    }
  }

  const handleDeleteAccount = async () => {
    setDeleting(true)
    try {
      await deleteAccount()
      toast.success('Account deleted')
      navigate('/')
    } catch (err) {
      toast.error(err.message || 'Failed to delete account')
    } finally {
      setDeleting(false)
      setShowDeleteModal(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="flex-1 pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="p-4 lg:p-8 max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl font-bold mb-6">Settings</h1>

            {/* Profile */}
            <Card className="mb-6">
              <h2 className="text-lg font-semibold mb-4">Profile</h2>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-background/50 border border-text-secondary/20 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled
                      className="w-full bg-background/30 border border-text-secondary/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-text-secondary cursor-not-allowed"
                    />
                  </div>
                  <p className="text-text-secondary text-xs mt-1">Email cannot be changed here</p>
                </div>
                <Button type="submit" loading={savingProfile} size="sm">
                  Save Changes
                </Button>
              </form>
            </Card>

            {/* Password */}
            <Card className="mb-6">
              <h2 className="text-lg font-semibold mb-4">Change Password</h2>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="w-full bg-background/50 border border-text-secondary/20 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full bg-background/50 border border-text-secondary/20 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary/50"
                    />
                  </div>
                </div>
                <Button type="submit" loading={savingPassword} size="sm" variant="secondary">
                  Update Password
                </Button>
              </form>
            </Card>

            {/* Danger zone */}
            <Card className="border border-error/20">
              <h2 className="text-lg font-semibold text-error mb-2">Danger Zone</h2>
              <p className="text-text-secondary text-sm mb-4">
                Permanently delete your account and all associated data. This cannot be undone.
              </p>
              <Button variant="danger" size="sm" onClick={() => setShowDeleteModal(true)}>
                <Trash2 size={16} />
                Delete Account
              </Button>
            </Card>
          </motion.div>
        </div>
      </div>
      <MobileNav />

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Account"
      >
        <p className="text-text-secondary mb-6">
          Are you sure you want to delete your account? All your resumes and data will be permanently removed.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" className="flex-1" loading={deleting} onClick={handleDeleteAccount}>
            Delete Forever
          </Button>
        </div>
      </Modal>
    </div>
  )
}
