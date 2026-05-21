"""
============================================================
AWS Lambda Function — Report Processor
Triggered by: Amazon EventBridge (scheduled rule)
Purpose: Process pending reports in RDS, update status
============================================================
"""

import json
import logging
import os
from datetime import datetime

import pymysql

# ============================================================
# Configure Logging
# ============================================================
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# ============================================================
# Database Configuration (from Environment Variables)
# ============================================================
DB_HOST     = os.environ.get('DB_HOST', 'localhost')
DB_PORT     = int(os.environ.get('DB_PORT', 3306))
DB_USER     = os.environ.get('DB_USER', 'admin')
DB_PASSWORD = os.environ.get('DB_PASSWORD', '')
DB_NAME     = os.environ.get('DB_NAME', 'team_report_db')


def get_db_connection():
    """
    Establish a connection to the Amazon RDS MySQL database.
    Connection is created per invocation (Lambda best practice for
    short-lived functions with scheduled triggers).
    """
    try:
        connection = pymysql.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME,
            connect_timeout=10,
            read_timeout=30,
            write_timeout=30,
            cursorclass=pymysql.cursors.DictCursor,
            autocommit=False
        )
        logger.info(f"✅ Connected to RDS MySQL at {DB_HOST}")
        return connection
    except pymysql.MySQLError as e:
        logger.error(f"❌ Failed to connect to RDS: {e}")
        raise


def process_single_report(cursor, report):
    """
    Process a single report:
    1. Update status to 'processing'
    2. Simulate processing (word count estimation, validation)
    3. Update status to 'processed' with metadata
    """
    report_id = report['report_id']
    file_name = report['file_name']
    file_size = report['file_size_bytes'] or 0

    logger.info(f"📄 Processing report #{report_id}: '{report['title']}'")

    # Step 1: Mark as 'processing'
    cursor.execute(
        "UPDATE reports SET status = 'processing', updated_at = NOW() WHERE report_id = %s",
        (report_id,)
    )

    # Step 2: Simulate report processing
    # In production, you could:
    #   - Download from S3 and parse the document
    #   - Run NLP analysis
    #   - Check for compliance
    #   - Generate summaries

    # Estimate word count based on file size (rough: ~6 bytes per word for PDFs)
    estimated_word_count = max(100, file_size // 6)

    # Estimate page count (rough: ~250 words per page)
    estimated_page_count = max(1, estimated_word_count // 250)

    # Step 3: Mark as 'processed' with metadata
    cursor.execute("""
        UPDATE reports 
        SET status       = 'processed',
            word_count   = %s,
            page_count   = %s,
            processed_at = NOW(),
            updated_at   = NOW()
        WHERE report_id  = %s
    """, (estimated_word_count, estimated_page_count, report_id))

    logger.info(
        f"  ✅ Report #{report_id} processed — "
        f"~{estimated_word_count} words, ~{estimated_page_count} pages"
    )
    return True


def lambda_handler(event, context):
    """
    Main Lambda handler — triggered by EventBridge scheduled rule.

    Event Example (from EventBridge):
    {
        "source": "aws.events",
        "detail-type": "Scheduled Event",
        "detail": {}
    }

    Returns:
        dict: Processing summary with counts
    """
    logger.info("=" * 60)
    logger.info("🚀 Report Processor Lambda — Execution Started")
    logger.info(f"   Trigger: {event.get('source', 'manual')}")
    logger.info(f"   Time:    {datetime.utcnow().isoformat()}Z")
    logger.info("=" * 60)

    connection = None
    processed_count = 0
    failed_count = 0
    total_pending = 0

    try:
        # Connect to RDS
        connection = get_db_connection()

        with connection.cursor() as cursor:
            # ------------------------------------------------
            # Fetch all reports with status = 'pending'
            # ------------------------------------------------
            cursor.execute("""
                SELECT r.report_id, r.title, r.file_name, r.file_size_bytes,
                       r.s3_bucket, r.s3_key, r.employee_id, r.team_id,
                       CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
                       t.team_name
                FROM reports r
                JOIN employees e ON r.employee_id = e.employee_id
                JOIN teams t ON r.team_id = t.team_id
                WHERE r.status = 'pending'
                ORDER BY r.created_at ASC
            """)
            pending_reports = cursor.fetchall()
            total_pending = len(pending_reports)

            logger.info(f"📋 Found {total_pending} pending report(s)")

            if total_pending == 0:
                logger.info("✅ No pending reports. Exiting.")
                return {
                    'statusCode': 200,
                    'body': json.dumps({
                        'message': 'No pending reports to process',
                        'processed': 0,
                        'failed': 0,
                        'total_pending': 0
                    })
                }

            # ------------------------------------------------
            # Process each pending report
            # ------------------------------------------------
            for report in pending_reports:
                try:
                    success = process_single_report(cursor, report)
                    if success:
                        processed_count += 1
                except Exception as e:
                    failed_count += 1
                    logger.error(
                        f"  ❌ Failed to process report #{report['report_id']}: {e}"
                    )
                    # Mark as 'failed' so it doesn't block future runs
                    try:
                        cursor.execute(
                            "UPDATE reports SET status = 'failed', updated_at = NOW() WHERE report_id = %s",
                            (report['report_id'],)
                        )
                    except Exception:
                        pass

            # Commit all changes
            connection.commit()

        # ------------------------------------------------
        # Summary
        # ------------------------------------------------
        summary = {
            'message':       'Report processing complete',
            'total_pending': total_pending,
            'processed':     processed_count,
            'failed':        failed_count,
            'timestamp':     datetime.utcnow().isoformat() + 'Z'
        }

        logger.info("=" * 60)
        logger.info(f"📊 Processing Summary:")
        logger.info(f"   Total Pending:  {total_pending}")
        logger.info(f"   Processed:      {processed_count}")
        logger.info(f"   Failed:         {failed_count}")
        logger.info("=" * 60)

        return {
            'statusCode': 200,
            'body': json.dumps(summary)
        }

    except pymysql.MySQLError as e:
        logger.error(f"❌ Database error: {e}")
        if connection:
            connection.rollback()
        return {
            'statusCode': 500,
            'body': json.dumps({
                'error': 'Database error occurred',
                'details': str(e)
            })
        }

    except Exception as e:
        logger.error(f"❌ Unexpected error: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'error': 'Unexpected error occurred',
                'details': str(e)
            })
        }

    finally:
        if connection and connection.open:
            connection.close()
            logger.info("🔒 Database connection closed")


# ============================================================
# For local testing
# ============================================================
if __name__ == '__main__':
    # Simulate EventBridge event
    test_event = {
        'source': 'local-test',
        'detail-type': 'Manual Test',
        'detail': {}
    }
    result = lambda_handler(test_event, None)
    print(json.dumps(result, indent=2))
