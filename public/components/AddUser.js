function AddUser({ onAdd }) {
    const [adding, setAdding] = React.useState(false);
    
    const [user, setUser] = React.useState({
        name: "", username: "", email: "",
        address: { street: "", suite: "", city: "" },
        phone: "", website: ""
    }); 

    const handleChange = (e) => {
        const { id, value } = e.target; 

        if (["street", "suite", "city"].includes(id)) {
            setUser((prevUser) => ({
                ...prevUser,
                address: {
                    ...prevUser.address,
                    [id]: value
                }
            })); 
        } else {
            setUser((prevUser) => ({
                ...prevUser,
                [id]: value
            })); 
        }
    };

    const handleAdd = () => {
        if (user.name === "" || user.username === "") {
            alert("Vui lòng nhập Name và Username!");
            return;
        }
        onAdd(user); 

        setUser({ name: "", username: "", email: "", address: { street: "", suite: "", city: "" }, phone: "", website: "" });
        setAdding(false);
    };

    if (!adding) {
        return <button onClick={() => setAdding(true)}>Thêm người dùng</button>;
    }

    return (
        <div>
            <button onClick={() => setAdding(true)}>Thêm người dùng</button>

            {adding && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h4>Thêm người dùng mới </h4>
                        <div>
                            <label htmlFor="name">Name:</label>
                            <input id="name" type="text" value={user.name} onChange={handleChange} />
                        </div>
                        <div>
                            <label htmlFor="username">Username:</label>
                            <input id="username" type="text" value={user.username} onChange={handleChange} />
                        </div>
                        <div>
                            <label htmlFor="email">Email:</label>
                            <input id="email" type="text" value={user.email} onChange={handleChange} />
                        </div>
                        <div>
                            <label htmlFor="phone">Phone:</label>
                            <input id="phone" type="text" value={user.phone} onChange={handleChange} />
                        </div>
                        
                        <button onClick={handleAdd}>Lưu</button>
                        <button onClick={() => setAdding(false)}>Hủy</button>
                    </div>
                </div>
            )}
        </div>
    );
}
