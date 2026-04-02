interface ErrorBoxProps{
    message: string
}

export default function ErrorBox({message}: ErrorBoxProps){
    return (
    <div className="flex items-center justify-center mb-6 bg-red-500 rounded-lg p-2">
        <p className="text-white text-center font-bold text-md">{message}</p>
    </div>
    )
}