class NotificationService {

    // Send Application Notification
    static sendApplicationNotification(
        contractor,
        labour,
        job
    ) {

        console.log(`
        New Application Received
        
        Contractor : ${contractor.fullName}
        Labour : ${labour.fullName}
        Job : ${job.title}
        `)

        // Future:
        // Email Notification
        // SMS Notification
        // Push Notification
        // Socket.io Realtime Notification
    }

    // Send Job Accepted Notification
    static sendAcceptedNotification(
        labour,
        job
    ) {

        console.log(`
        Application Accepted
        
        Labour : ${labour.fullName}
        Job : ${job.title}
        `)
    }

    // Send Job Rejected Notification
    static sendRejectedNotification(
        labour,
        job
    ) {

        console.log(`
        Application Rejected
        
        Labour : ${labour.fullName}
        Job : ${job.title}
        `)
    }

    // Send New Job Notification
    static sendNewJobNotification(
        labours,
        job
    ) {

        console.log(`
        New Job Posted
        
        Total Labours Notified : ${labours.length}
        Job : ${job.title}
        `)
    }
}

export default NotificationService