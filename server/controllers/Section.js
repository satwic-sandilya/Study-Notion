const Section = require("../models/Section");
const Course = require("../models/Course");
const SubSection = require("../models/SubSection");

exports.createSection = async (req, res) => {
    try {
        //fetch data
        const { sectionName, courseId } = req.body
        //data valdation
        if (!sectionName || !courseId) {
            return res.status(400).json({
                success: false,
                message: "all fields required",
            });
        }
        //create section
        const newSection = await Section.create(
            { sectionName },
        );
        //updatecourse with section objectId
        const updatedCourse = await Course.findByIdAndUpdate(courseId,
            {
                $push: {
                    courseContent: newSection._id,
                }
            },
            {new:true},
        ).populate({  //use populate to replace sections/sub-sections both in the updatedCourseDetails
				path: "courseContent",
				populate: {
					path: "subSection",
				},
			})
			.exec();
        //return response
        return res.status().json({
            success: true,
            message: "section created successfully",
            data: updatedCourse,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Cannot create section",
        });
    }
}

// update section

exports.updateSection = async (req,res) => {
    try {
        //fetch data
        const {sectionName,sectionId} = req.body;
        //validate data
          if (!sectionName || !sectionId) {
            return res.status(400).json({
                success: false,
                message: "all fields required",
            });
        }
        //update section
        const updatedSection = await Section.findByIdAndUpdate(sectionId,{sectionName},{new:true});
        const course = await Course.findById(courseId)
		.populate({
			path:"courseContent",
			populate:{
				path:"subSection",
			},
		})
		.exec();
        //return response
        return res.status(200).json({
            success:true,
            message:"Section updated successfully",
            data:course,
        });
    } catch (error) {
          return res.status(500).json({
            success: false,
            message: "Cannot update section",
        });
    }
}

//delete section

exports.deleteSection = async (req, res) => {
	try {

		const { sectionId, courseId }  = req.body;
		await Course.findByIdAndUpdate(courseId, {
			$pull: {
				courseContent: sectionId,
			}
		})
		const section = await Section.findById(sectionId);
		console.log(sectionId, courseId);
		if(!section) {
			return res.status(404).json({
				success:false,
				message:"Section not Found",
			})
		}

		//delete sub section
		await SubSection.deleteMany({_id: {$in: section.subSection}});

		await Section.findByIdAndDelete(sectionId);

		//find the updated course and return 
		const course = await Course.findById(courseId).populate({
			path:"courseContent",
			populate: {
				path: "subSection"
			}
		})
		.exec();

		res.status(200).json({
			success:true,
			message:"Section deleted",
			data:course
		});
	} catch (error) {
		console.error("Error deleting section:", error);
		res.status(500).json({
			success: false,
			message: "Internal server error",
		});
	}
};   