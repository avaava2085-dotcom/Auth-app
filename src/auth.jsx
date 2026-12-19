import { useQuery, useMutation } from "@tanstack/react-query"
import { ClipLoader } from "react-spinners"
import api from "./api"
import { useState } from "react"


const Login = () => {

    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [isLoggedIn, setIsLoggedIn] = useState(false)

    const mutation = useMutation({
        mutationFn: async (dataLogin) => {
            const response = await api.post("/auth/login", dataLogin)

            localStorage.setItem("accessToken", response.data.accessToken)
            localStorage.setItem("refreshToken", response.data.refreshToken)

            return response.data
        },
        onSuccess: () => {
            setIsLoggedIn(true)
        },

        onError: (error) => {
            console.log(error.message)
        }

    })

    const handleForm = (e) => {
        e.preventDefault()

        mutation.mutate({
            username: username,
            password: password
        })
    }

    const { data: user, isLoading, isError, error } = useQuery({
        queryKey: ["user"],
        queryFn: async () => {
            const response = await api.get("/auth/me")
            return response.data
        },
        enabled: isLoggedIn
    })

    const handleLogout = () => {
        localStorage.removeItem("accessToken")
        localStorage.removeItem("refreshToken")
        setIsLoggedIn(false)
    }

    if (mutation.isPending) return (<p><div className="flex justify-center items-center min-h-screen">
        <ClipLoader color="#ffffff" size={50} />
    </div></p>)
    if (isLoading) return (<p><div className="flex justify-center items-center min-h-screen">
        <ClipLoader color="#ffffff" size={50} />
    </div></p>)
    if (isError) return (<p>{error.message}</p>)


    return (
        <>
            {!isLoggedIn ? (
                <div className="flex justify-center items-center min-h-screen">
                    <form onSubmit={handleForm} class="flex flex-col w-[calc(100%-2rem)] max-w-sm text-white gap-5 bg-white/10 backdrop-blur-xl border border-white/30 rounded-4xl p-10 shadow-xl ">
                        <input
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="username" className="text-center bg-white/20 backdrop-blur-xl border border-white/30 rounded-4xl p-1.5 shadow-xl" />
                        <input
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="password"
                            type="password" className=" text-center bg-white/20 backdrop-blur-xl border border-white/30 rounded-4xl p-1.5 shadow-xl" />
                        <button type="submit" className="bg-[#7138F5]  border border-white/30 rounded-4xl p-1.5 shadow-xl">Login</button>
                    </form>
                </div>
            ) : (
                <section className="flex justify-center items-center min-h-screen">
                    <div className="bg-white/10 backdrop-blur-xl border border-white/30 rounded-4xl p-6 sm:p-10 md:p-20 shadow-xl w-[calc(100%-2rem)] max-w-xl">

                        <p className="text-white text-xl sm:text-2xl">wellcome back , {user.firstName}!
                        </p>

                        <button className="bg-[#7138F5] border border-white/30 rounded-4xl p-1.5 shadow-xl text-base text-white mt-5" onClick={handleLogout}>Logout</button>
                    </div>
                </section>
            )
            }
        </>
    )
}
export default Login