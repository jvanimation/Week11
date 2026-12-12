import express from "express"
import pool from "./db/pool.js"

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())

// default/home route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to the pet adoption agency"
    })
})

app.get("/test-db", async (req, res) => {

    try {
        const result = await pool.query("select count(*) from pets")

        res.json({
            message: `Database connected succesfully with a count of ${result.rows[0].count} records`
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: `Database connection failed`
        })
    }
})

// app.get("/pets", async (req, res) => {

//     try {
//         const result = await pool.query("select * from pets")
//         res.status(200).json(result.rows)

//     } catch (error) {
//         console.error(error)
//         res.status(500).json({
//             message: `Failed to retrieve pets`
//         })
//     }
// })

app.get("/pets/:id", async (req, res) => {
    try {
        const id = Number(req.params.id)

        const result = await pool.query("select * from pets where id = $1", [id])

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "no pets found"
            })
        }

        res.status(200).json(result.rows)

    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: `Failed to retrieve pets`
        })
    }
})

app.get("/pets", async (req, res) => {
    try {
        const { type } = req.query
        let result

        if (type) {
            result = await pool.query("select * from pets where type = $1", [type])
        } else {
            result = await pool.query("select * from pets")
        }

        res.status(200).json(result.rows)

    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: `Failed to retrieve pets`
        })
    }
})

app.listen(port, () => {
    console.log(`Server running on port ${port}`)
})

app.put("/pets/:id", async (req, res) => {
    try {
        const id = Number(req.params.id)
        const { name, type, age, adopted } = req.body

        const result = await pool.query(
            "update pets set name = $1, type = $2, age = $3, adopted = $4 where id = $5 returning *",
            [name, type, age, adopted, id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "no pets found"
            })
        }

        res.status(200).json(result.rows)

    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: `Failed to update pet`
        })
    }
})

app.delete("/pets/:id", async (req, res) => {
    try {
        const id = Number(req.params.id)

        const result = await pool.query(
            "delete from pets where id = $1 returning *",
            [id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "no pets found"
            })
        }

        res.status(200).json(result.rows)

    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: `Failed to delete pet`
        })
    }
})

app.post("/pets", async (req, res) => {
    try {
        const { name, type, age, adopted } = req.body

        const result = await pool.query(
            "insert into pets (name, type, age, adopted) values ($1, $2, $3, $4) returning *",
            [name, type, age, adopted]
        )

        res.status(201).json(result.rows)

    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: `Failed to create pet`
        })
    }
})

app.put("/pets/:id/adopt", async (req, res) => {
    try {
        const id = Number(req.params.id)

        const result = await pool.query(
            "update pets set adopted = true where id = $1 returning *",
            [id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "no pets found"
            })
        }

        res.status(200).json(result.rows)

    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: `Failed to adopt pet`
        })
    }
})

app.put("/pets/:id/return", async (req, res) => {
    try {
        const id = Number(req.params.id)

        const result = await pool.query(
            "update pets set adopted = false where id = $1 returning *",
            [id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "no pets found"
            })
        }

        res.status(200).json(result.rows)

    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: `Failed to return pet`
        })
    }
})

// Retrieve pets
app.get("/pets", async (req, res) => {
    try {
        const { type, search } = req.query
        let result

        if (type && search) {
            result = await pool.query(
                "select * from pets where type = $1 and name ilike $2",
                [type, `%${search}%`]
            )
        } else if (type) {
            result = await pool.query("select * from pets where type = $1", [type])
        } else if (search) {
            result = await pool.query("select * from pets where name ilike $1", [`%${search}%`])
        } else {
            result = await pool.query("select * from pets")
        }

        res.status(200).json(result.rows)
    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: 'Failed to retrieve pets'
        })
    }
})

app.get("/reports/pets", async (req, res) => {
    try {
        const results = await pool.query(
            "SELECT type, COUNT(*) AS total FROM pets GROUP BY type ORDER BY total DESC"
        )
        res.status(200).json(results.rows)
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Failed to build a report.' })
    }
})

app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
})

app.get("/pets?search=bel", async (req, res) => {
    try {
        const { search } = req.query
        const result = await pool.query("select * from pets where name ilike $1", [`%${search}%`])
        res.status(200).json(result.rows)
    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: 'Failed to retrieve pets'
        })
    }
})

app.get("/pets/adoptableReturn", async (req, res) => {
    try {
        const result = await pool.query("select * from pets where adopted = false")
        res.status(200).json(result.rows)
    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: 'Failed to retrieve adoptable pets'
        })
    }
})

app.get("/pets/oldestReturn", async (req, res) => {
    try {
        const result = await pool.query("select * from pets order by age desc limit 1")
        res.status(200).json(result.rows)
    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: 'Failed to retrieve the oldest pet'
        })
    }
})

app.get("/reports/average-age", async (req, res) => {
    try {
        const result = await pool.query("select avg(age) as average_age from pets")
        res.status(200).json(result.rows)
    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: 'Failed to retrieve the average age of pets'
        })
    }
})

app.get("/pets/with-shelters", async (req, res) => {
    try {
        const result = await pool.query("select * from pets where shelter_id is not null")
        res.status(200).json(result.rows)
    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: 'Failed to retrieve pets with shelters'
        })
    }
})