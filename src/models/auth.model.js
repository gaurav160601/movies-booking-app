const db=require("../config/db");

const getUserByEmail= async(email)=>{
    const sql=`
    Select user_id,name ,email,password 
    FROM users 
    WHERE email=? LIMIT 1
    `;
    const[rows]=await db.promise().query(sql,[email]);
    return rows[0] || null;
};

const createUser= async ({name ,email,hashedPassword})=>{
    const sql=`
    INSERT INTO users (name ,email,password,role)
    VALUES(?,?,?,'USER')
    `;
const [result]=await db.promise().execute(sql,[
    name,
    email,
    hashedPassword
]);
return result.insertId;
};

module.exports={
    getUserByEmail,
    createUser
};
