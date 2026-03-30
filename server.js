var express = require("express");
var db = require('./db-connections');
var app = express();
app.use(express.json());
const multer = require("multer");
const path = require("path");

//static files are to be served from the public folder - for eg. html, images, css
app.use(express.static("./public"));
//storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "public/images");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

app.route('/testjson').get(function (req, res) {

    res.json({ message: 'Welcome to my server' });
});

app.route('/testtext').get(function (req, res) {

    res.send("This message is not a json");
});


app.route("/animal").get(function (req, res) {
    // SQL query to fetch all records from the 'ANIMAL' table
    var sql = "SELECT ID,NAME,AGE,SPECIES.SPECIES_ID,SPECIES.SPECIES_NAME AS SPECIES,GENDER.GENDER_ID,GENDER.GENDER_NAME AS GENDER,BREED.BREED_ID,BREED.BREED_NAME AS BREED,STATUS.STATUS_ID,STATUS.STATUS_NAME AS STATUS,PERSONALITY,IMAGE_URL FROM ANIMAL_ADOPTION.ANIMAL JOIN SPECIES ON ANIMAL.SPECIES_ID=SPECIES.SPECIES_ID JOIN BREED ON ANIMAL.BREED_ID=BREED.BREED_ID JOIN STATUS ON ANIMAL.STATUS_ID=STATUS.STATUS_ID JOIN GENDER ON ANIMAL.GENDER_ID=GENDER.GENDER_ID ORDER BY ANIMAL.ID ASC";

    // Perform database query
    db.query(sql, function (error, result) { // Execute the query on the database
        if (error) // Check for any errors in the query
        {
            throw error; // If there is an error, throw it (this will crash the app)
        }
        else {
            res.json(result);// If the query is successful, send the results as a JSON response
        }
    });

});

//api to get animal based on a specific ID
app.route("/animal/:id").get(function (req, res) {
    //code to perform the database query to a specific animal details
    var sql = "SELECT ID,NAME,AGE,SPECIES.SPECIES_ID,SPECIES.SPECIES_NAME AS SPECIES,GENDER.GENDER_ID,GENDER.GENDER_NAME AS GENDER,BREED.BREED_ID,BREED.BREED_NAME AS BREED,STATUS.STATUS_ID,STATUS.STATUS_NAME AS STATUS,PERSONALITY,IMAGE_URL FROM ANIMAL_ADOPTION.ANIMAL JOIN SPECIES ON ANIMAL.SPECIES_ID=SPECIES.SPECIES_ID JOIN BREED ON ANIMAL.BREED_ID=BREED.BREED_ID JOIN STATUS ON ANIMAL.STATUS_ID=STATUS.STATUS_ID JOIN GENDER ON ANIMAL.GENDER_ID=GENDER.GENDER_ID WHERE ID = ? ";
    var parameter = [req.params.id];

    //Perform database query
    db.query(sql, parameter, function (error, result) {
        if (error) {
            throw error;
        }
        else {
            res.json(result);
        }
    });

});

/*
//animal post to insert data
app.route("/animal").post(function (req, res) {
//app.post("/animal", upload.single("image"), function (req, res){
    //sql to insert data into animal table
    //var imagePath = "images/*" + req.file.filename;
    var sql = "INSERT INTO ANIMAL_ADOPTION.ANIMAL (name, age, breed_id, status_id, species_id, gender_id, personality,image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
    var parameter = [req.body.name, req.body.age, req.body.breed_id, req.body.status_id, req.body.species_id, req.body.gender_id, req.body.personality, req.body.image_url];
    //Perform database query
    db.query(sql, parameter, function (error, result) {
        if (error) {
            throw error;
        }
        else {
            res.json(result);
        }
    });

});*/
// insert data
app.post("/animal", upload.single("image"), function (req, res) {

    const imagePath = "images/" + req.file.filename;

    const sql = `
        INSERT INTO ANIMAL_ADOPTION.ANIMAL
        (name, age, breed_id, status_id, species_id, gender_id, personality, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
        req.body.name,
        req.body.age,
        req.body.breed_id,
        req.body.status_id,
        req.body.species_id,
        req.body.gender_id,
        req.body.personality,
        imagePath
    ];

    db.query(sql, params, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false });
        }
        res.json({ success: true });
    });
});


//update animal data with file input image
app.put("/animal/update", upload.single("image"), (req, res) => {

    let imagePath = req.body.old_image; // keep old image by default

    if (req.file) {
        imagePath = "images/" + req.file.filename; // replace if new file uploaded
    }

    const sql = `
        UPDATE ANIMAL_ADOPTION.ANIMAL
        SET name = ?, age = ?, breed_id = ?, status_id = ?, 
            species_id = ?, gender_id = ?, personality = ?, image_url = ?
        WHERE id = ?
    `;

    const params = [
        req.body.name,
        req.body.age,
        req.body.breed_id,
        req.body.status_id,
        req.body.species_id,
        req.body.gender_id,
        req.body.personality,
        imagePath,
        req.body.id
    ];

    db.query(sql, params, (err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false });
        }
        res.json({ success: true });
    });
});


//animal delete 
app.route("/animal/:id").delete(function (req, res) {
    var sql = "DELETE FROM ANIMAL_ADOPTION.ANIMAL WHERE id = ?";
    var parameter = [req.params.id];
    //Perform database query
    db.query(sql, parameter, function (error, result) {
        if (error) {
            throw error;
        }
        else {
            res.json(result);
        }
    });

});

//admin post to insert data
app.post('/admin', (req, res) => {
    const { username, password } = req.body;

    const sql = "SELECT * FROM ADMIN WHERE USERNAME = ? AND PASSWORD = ?";

    db.query(sql, [username, password], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }

        if (results.length > 0) {
            // Admin found
            res.json({ success: true });
        } else {
            // Invalid credentials
            res.json({ success: false });
        }
    });
});
/*species*/
app.get("/breeds/:speciesId", (req, res) => {
    const speciesId = req.params.speciesId;

    const sql = "SELECT breed_id, breed_name FROM breed WHERE species_id = ?";
    db.query(sql, [speciesId], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(result);
    });
});


app.listen(8080, "127.0.0.1");
console.log("Webserver is started on http://127.0.0.1:8080");