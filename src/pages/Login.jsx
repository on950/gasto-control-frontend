import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useAuth } from '../context/AuthProvider'
import toast from 'react-hot-toast'

const schema = yup.object({
  email: yup.string().email('Email inválido').required('Email requerido'),
  password: yup.string().min(8, 'Mínimo 8 caracteres').required('Contraseña requerida')
})

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn, signInWithMagicLink } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema)
  })

  const from = location.state?.from?.pathname || '/'

  const onSubmit = async (data) => {
    setIsLoading(true)
    const { error } = await signIn(data.email, data.password)
    setIsLoading(false)

    if (error) {
      toast.error(error.message)
      return
    }
    toast.success('¡Bienvenido!')
    navigate(from, { replace: true })
  }

  const handleMagicLink = async (e) => {
    e.preventDefault()
    const email = register('email').value?.trim()
    if (!email) {
      toast.error('Ingresa tu email primero')
      return
    }

    setIsLoading(true)
    const { error } = await signInWithMagicLink(email)
    setIsLoading(false)

    if (error) {
      toast.error(error.message)
      return
    }
    toast.success('Revisa tu email para ingresar')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Iniciar Sesión</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">GastoControl - Gestión financiera</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
              <input
                id="email"
                type="email"
                {...register('email')}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus-visible:border-teal-500 focus-visible:ring-teal-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Contraseña</label>
              <input
                id="password"
                type="password"
                {...register('password')}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus-visible:border-teal-500 focus-visible:ring-teal-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 bg-teal-600 text-white rounded-md font-medium hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2"
            >
              {isLoading ? 'Iniciando...' : 'Iniciar Sesión'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">O</span>
            </div>
          </div>

          <form onSubmit={handleMagicLink} className="space-y-4">
            <div>
              <label htmlFor="magicEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email para Magic Link</label>
              <input
                id="magicEmail"
                type="email"
                {...register('email')}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus-visible:border-teal-500 focus-visible:ring-teal-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2"
            >
              {isLoading ? 'Enviando...' : 'Enviar Magic Link'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            ¿No tienes cuenta? <Link to="/register" className="text-teal-600 hover:text-teal-500 font-medium">Regístrate</Link>
          </p>
          <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
            <Link to="/forgot-password" className="text-teal-600 hover:text-teal-500">¿Olvidaste tu contraseña?</Link>
          </p>
        </div>
      </div>
    </div>
  )
}